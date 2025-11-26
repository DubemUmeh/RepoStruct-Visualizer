
import { auth } from "@/auth";
import HomeClient from "@/components/HomeClient";
import AuthButton from "@/components/AuthButton";

export default async function Home() {
  const session = await auth();
  // @ts-expect-error accessToken is not typed in default session
  const accessToken = session?.accessToken as string | undefined;

  return (
    <HomeClient 
      accessToken={accessToken} 
      authButton={<AuthButton />} 
    />
  );
}