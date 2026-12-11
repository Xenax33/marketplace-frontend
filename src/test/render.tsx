import type { ReactElement } from "react";

import { QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";

import { MotionProvider } from "@/components/providers/motion-provider";
import { createQueryClient } from "@/components/providers/query-provider";

export function renderWithProviders(ui: ReactElement) {
  const queryClient = createQueryClient();

  render(
    <QueryClientProvider client={queryClient}>
      <MotionProvider>{ui}</MotionProvider>
    </QueryClientProvider>,
  );

  return { user: userEvent.setup(), queryClient };
}
