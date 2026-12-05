import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { getTodayInSeoul } from "@/shared/lib/seoul-date";

import {
  createEmptyDraft,
  ingredientDraftFormSchema,
  type IngredientDraftFormInput,
  type IngredientDraftFormValues,
} from "../model/ingredient-draft-form-schema";
import type { RegisterCapacity } from "../model/register-capacity";

export const emptyCapacity: RegisterCapacity = {
  stockTypeCount: 0,
  stockTypeLimit: 1500,
  remainingSlots: 1500,
  isLimitReached: false,
  existingStockKeys: [],
  isEstimate: false,
};

export function DraftForm({ children }: { children: ReactNode }) {
  const form = useForm<
    IngredientDraftFormInput,
    unknown,
    IngredientDraftFormValues
  >({
    resolver: zodResolver(ingredientDraftFormSchema),
    mode: "onChange",
    defaultValues: { drafts: [createEmptyDraft()] },
  });
  return <FormProvider {...form}>{children}</FormProvider>;
}

export async function pickToday(
  user: { click: (element: Element) => Promise<void> },
  canvas: { getByRole: (role: string, options?: object) => HTMLElement },
  body: {
    findByRole: (role: string, options?: object) => Promise<HTMLElement>;
  },
) {
  const [, month, day] = getTodayInSeoul().split("-").map(Number);
  await user.click(canvas.getByRole("button", { name: /기한 선택/ }));
  await body.findByRole("dialog");
  await user.click(
    await body.findByRole("button", {
      name: new RegExp(`${month}월 ${day}일`),
    }),
  );
}
