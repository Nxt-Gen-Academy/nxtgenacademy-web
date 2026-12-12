import ConfirmInviteCard from "./ConfirmInviteCard";

interface AuthConfirmPageProps {
  searchParams: Promise<{
    token_hash?: string;
    type?: string;
  }>;
}

export default async function AuthConfirmPage({
  searchParams,
}: AuthConfirmPageProps) {
  const params = await searchParams;
  const tokenHash =
    typeof params.token_hash === "string" ? params.token_hash : null;
  const type = typeof params.type === "string" ? params.type : null;

  return <ConfirmInviteCard tokenHash={tokenHash} type={type} />;
}
