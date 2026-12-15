import { getProfile } from '../example/db'
import { ProfileForm } from '../example/form'
import { Devtools } from './devtools'

export default async function Home() {
  const { username } = await getProfile()

  return (
    <>
      <ProfileForm defaultValues={{ username }} />
      <Devtools />
    </>
  )
}
