// Supabase client injected after authentication. No credentials stored here.
export function profileStore(client) {
  const table = () => client.from('forma_profiles')
  const values = ({name,height,sex,logs,goals}) => ({name,height,sex:sex||null,logs,goals:goals ?? {}})
  async function result(query) {
    const {data,error} = await query
    if (error) throw error
    return data
  }
  return {
    list: () => result(table().select('*').order('name').order('id')),
    permissions: () => result(client.from('forma_access').select('profile_id,can_edit')),
    async migrate(profiles) {
      // Only on explicit approval, into an empty account. One atomic insert.
      if (!profiles.length) return []
      if ((await this.list()).length) throw Error('Já há perfis na nuvem. Revise antes de migrar.')
      return result(table().insert(profiles.map(values)).select())
    },
    async change(before, after) {
      if (!before) return result(table().insert(values(after)).select().single())
      const query = after ? table().update(values(after)) : table().delete()
      const row = await result(query.eq('id',before.id).eq('revision',before.revision).select().maybeSingle())
      if (!row) throw Error('Perfil alterado em outro dispositivo ou sem permissão. Atualize antes de tentar novamente.')
      return row
    }
  }
}
