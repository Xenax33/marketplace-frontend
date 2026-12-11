import { PrivateGuard } from "@/components/layout/private-guard";

export default function PrivateLayout({ children }: LayoutProps<"/">) {
  return <PrivateGuard>{children}</PrivateGuard>;
}
