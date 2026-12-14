type NamedUser = {
  username: string;
  first_name?: string;
  last_name?: string;
};

export function displayName({ username, first_name, last_name }: NamedUser) {
  const fullName = [first_name, last_name].filter(Boolean).join(" ").trim();

  return fullName || username;
}
