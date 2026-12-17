import { createClient, isAuthError, isAuthRetryableFetchError, type SupabaseClient } from '@supabase/supabase-js'
import { ConnectionError, InvalidCredentialsError, MissingFlatmateError, type Backend, type Expense, type ExpenseChanges, type Flatmate, type ListId, type NewExpense, type NewSettlement, type NewShoppingItem, type Session, type Settlement, type ShoppingItem, type Topic, type Unsubscribe } from './Backend'

/** A request that got no answer becomes a ConnectionError; an answer refusing it (or a bug) stays as it is. */
function orConnectionError(error: { message: string; code?: string }) {
  if (isAuthError(error)) return isAuthRetryableFetchError(error) ? new ConnectionError() : error
  // PostgREST answers always carry an error code; a request that never reached it has none.
  return error.code ? error : new ConnectionError()
}

const TOPIC_BY_TABLE: Record<string, Topic> = { flatmates: 'flatmates', expenses: 'expenses', settlements: 'settlements', shopping_items: 'shopping' }

export class SupabaseBackend implements Backend {
  private client: SupabaseClient
  // supabase-js reuses a channel by name, and a subscribed channel takes no new listeners
  private channelCount = 0

  constructor(url: string, publishableKey: string) {
    this.client = createClient(url, publishableKey)
  }

  async getSession(): Promise<Session | null> {
    const { data, error } = await this.client.auth.getSession()
    if (error) throw orConnectionError(error)
    return data.session ? this.sessionFor(data.session.user.id) : null
  }

  async login(email: string, password: string): Promise<Session> {
    const { data, error } = await this.client.auth.signInWithPassword({ email, password })
    if (error?.code === 'invalid_credentials') throw new InvalidCredentialsError()
    if (error) throw orConnectionError(error)
    return this.sessionFor(data.user.id)
  }

  async logout(): Promise<void> {
    const { error } = await this.client.auth.signOut()
    if (error) throw orConnectionError(error)
  }

  async listFlatmates(): Promise<Flatmate[]> {
    const { data, error } = await this.client.from('flatmates').select('id, name').order('name')
    if (error) throw orConnectionError(error)
    return data
  }

  async listExpenses(): Promise<Expense[]> {
    const { data, error } = await this.client
      .from('expenses')
      .select('id, label, amount_cents, date, payer_id, participant_ids, creator_id, created_at')
    if (error) throw orConnectionError(error)
    return data.map((e) => ({
      id: e.id,
      label: e.label,
      amountCents: e.amount_cents,
      date: e.date,
      payerId: e.payer_id,
      participantIds: e.participant_ids,
      creatorId: e.creator_id,
      createdAt: new Date(e.created_at),
    }))
  }

  async createExpense(expense: NewExpense): Promise<void> {
    const { error } = await this.client.from('expenses').insert({
      label: expense.label,
      amount_cents: expense.amountCents,
      date: expense.date,
      payer_id: expense.payerId,
      participant_ids: expense.participantIds,
      creator_id: expense.creatorId,
      created_at: expense.createdAt.toISOString(),
    })
    if (error) throw orConnectionError(error)
  }

  async updateExpense(id: string, changes: ExpenseChanges): Promise<void> {
    const { error } = await this.client
      .from('expenses')
      .update({
        label: changes.label,
        amount_cents: changes.amountCents,
        date: changes.date,
        payer_id: changes.payerId,
        participant_ids: changes.participantIds,
      })
      .eq('id', id)
    if (error) throw orConnectionError(error)
  }

  async deleteExpense(id: string): Promise<void> {
    const { error } = await this.client.from('expenses').delete().eq('id', id)
    if (error) throw orConnectionError(error)
  }

  async listSettlements(): Promise<Settlement[]> {
    const { data, error } = await this.client.from('settlements').select('id, created_at, creator_id, transfers')
    if (error) throw orConnectionError(error)
    return data.map((s) => ({
      id: s.id,
      createdAt: new Date(s.created_at),
      creatorId: s.creator_id,
      transfers: (s.transfers as { from_id: string; to_id: string; amount_cents: number }[]).map((t) => ({
        fromId: t.from_id,
        toId: t.to_id,
        cents: t.amount_cents,
      })),
    }))
  }

  async createSettlement(settlement: NewSettlement): Promise<void> {
    const { error } = await this.client.from('settlements').insert({
      created_at: settlement.createdAt.toISOString(),
      creator_id: settlement.creatorId,
      transfers: settlement.transfers.map((t) => ({ from_id: t.fromId, to_id: t.toId, amount_cents: t.cents })),
    })
    if (error) throw orConnectionError(error)
  }

  async deleteSettlement(id: string): Promise<void> {
    const { error } = await this.client.from('settlements').delete().eq('id', id)
    if (error) throw orConnectionError(error)
  }

  async listShoppingItems(): Promise<ShoppingItem[]> {
    const { data, error } = await this.client.from('shopping_items').select('id, list, name, added_at, bought_at')
    if (error) throw orConnectionError(error)
    return data.map((i) => ({
      id: i.id,
      list: i.list,
      name: i.name,
      addedAt: new Date(i.added_at),
      boughtAt: i.bought_at ? new Date(i.bought_at) : null,
    }))
  }

  async addShoppingItem(item: NewShoppingItem): Promise<void> {
    const { error } = await this.client.from('shopping_items').insert({ list: item.list, name: item.name, added_at: item.addedAt.toISOString() })
    if (error) throw orConnectionError(error)
  }

  async setShoppingItemBought(id: string, boughtAt: Date | null): Promise<void> {
    const { error } = await this.client
      .from('shopping_items')
      .update({ bought_at: boughtAt?.toISOString() ?? null })
      .eq('id', id)
    if (error) throw orConnectionError(error)
  }

  async deleteShoppingItem(id: string): Promise<void> {
    const { error } = await this.client.from('shopping_items').delete().eq('id', id)
    if (error) throw orConnectionError(error)
  }

  async clearBoughtShoppingItems(list: ListId): Promise<void> {
    const { error } = await this.client.from('shopping_items').delete().eq('list', list).not('bought_at', 'is', null)
    if (error) throw orConnectionError(error)
  }

  subscribe(onChange: (topic: Topic) => void): Unsubscribe {
    const channel = this.client
      .channel(`changes-${++this.channelCount}`)
      .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
        const topic = TOPIC_BY_TABLE[payload.table]
        if (topic) onChange(topic)
      })
      .subscribe()
    return () => {
      this.client.removeChannel(channel)
    }
  }

  private async sessionFor(userId: string): Promise<Session> {
    const { data, error } = await this.client.from('flatmates').select('id, name').eq('id', userId).maybeSingle()
    if (error) throw orConnectionError(error)
    if (!data) {
      await this.client.auth.signOut()
      throw new MissingFlatmateError()
    }
    return { flatmate: data }
  }
}
