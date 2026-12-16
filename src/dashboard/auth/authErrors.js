// Supabase Auth's errors in Armenian, by error.code (and, for older
// answers without a code, the message). Used by the sign-in screen and the
// settings page; anything not known here gets one plain sentence.
const BY_CODE = {
  invalid_credentials: 'Էլ. փոստը կամ գաղտնաբառը սխալ է։',
  email_not_confirmed: 'Էլ. փոստը դեռ հաստատված չէ։ Ստուգեք Ձեր փոստարկղը։',
  user_already_exists: 'Այս էլ. փոստով հաշիվ արդեն կա։ Մուտք գործեք։',
  email_exists: 'Այս էլ. փոստով հաշիվ արդեն կա։ Մուտք գործեք։',
  weak_password: 'Գաղտնաբառը թույլ է։ Ընտրեք առնվազն 8 նիշ՝ տառերով և թվերով։',
  same_password: 'Նոր գաղտնաբառը պետք է տարբերվի հինից։',
  over_request_rate_limit: 'Չափազանց շատ փորձեր։ Փորձեք մի քանի րոպեից։',
  over_email_send_rate_limit: 'Չափազանց շատ փորձեր։ Փորձեք մի քանի րոպեից։',
}

export function authErrorText(error) {
  if (!error) return ''
  if (BY_CODE[error.code]) return BY_CODE[error.code]
  const m = String(error.message || '')
  if (error.status === 429 || /rate limit|too many/i.test(m)) return BY_CODE.over_request_rate_limit
  if (/invalid login credentials/i.test(m)) return BY_CODE.invalid_credentials
  if (/email not confirmed/i.test(m)) return BY_CODE.email_not_confirmed
  if (/already (been )?registered|already exists/i.test(m)) return BY_CODE.user_already_exists
  if (/weak|at least \d+ characters/i.test(m)) return BY_CODE.weak_password
  if (error.name === 'AuthRetryableFetchError' || /failed to fetch|network/i.test(m) || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return 'Ինտերնետ կապ չկա։ Ստուգեք կապը և փորձեք կրկին։'
  }
  return 'Չստացվեց։ Փորձեք կրկին։'
}

// What a new password must be (everywhere one is set).
export const MIN_PASSWORD = 8
