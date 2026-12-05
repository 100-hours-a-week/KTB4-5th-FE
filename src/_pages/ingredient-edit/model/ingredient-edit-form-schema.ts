import { z } from "zod";

import {
  INGREDIENT_CATEGORIES,
  INGREDIENT_MEASURE_TYPES,
  INGREDIENT_STORAGE_TYPES,
  type IngredientWeightUnit,
  normalizeIngredientName,
} from "@/entities/ingredient";
import {
  ingredientNameSchema,
  ingredientQuantitySchema,
  ingredientWeightValueSchema,
} from "@/features/ingredient-form";
import { ingredientExpirationDateSchema } from "@/features/select-expiration-date";
import { INGREDIENT_WEIGHT_MAX } from "@/shared/config";

export const EDIT_WEIGHT_UNITS = ["G", "ML"] as const;

const baseSchema = z.object({
  name: ingredientNameSchema,
  category: z.enum(INGREDIENT_CATEGORIES),
  measureType: z.enum(INGREDIENT_MEASURE_TYPES),
  storageType: z.enum(INGREDIENT_STORAGE_TYPES),
  quantity: ingredientQuantitySchema,
  weightValue: ingredientWeightValueSchema,
  weightUnit: z.enum(EDIT_WEIGHT_UNITS),
  expirationDate: z.string(),
});

export function createIngredientEditFormSchema(
  initialExpirationDate: string,
  initialName: string,
  initialWeightValue: string,
) {
  return baseSchema
    .extend({
      weightValue: z
        .string()
        .superRefine((value, ctx) => {
          const weight = Number(value);
          if (
            value === initialWeightValue &&
            value !== "" &&
            Number.isFinite(weight) &&
            weight > 0 &&
            weight <= INGREDIENT_WEIGHT_MAX
          )
            return;
          const result = ingredientWeightValueSchema.safeParse(value);
          if (!result.success)
            ctx.addIssue({
              code: "custom",
              message:
                result.error.issues[0]?.message ?? "측정값을 확인해 주세요",
            });
        })
        .transform((value) => (value === "" ? null : Number(value))),
      name: z
        .string()
        .superRefine((name, ctx) => {
          if (name === initialName && name.trim() && name.length <= 100) return;
          if (normalizeIngredientName(name) === "") {
            ctx.addIssue({ code: "custom", message: "1~10자로 입력해주세요" });
            return;
          }
          const result = ingredientNameSchema.safeParse(name);
          if (!result.success) {
            ctx.addIssue({
              code: "custom",
              message:
                result.error.issues[0]?.message ?? "재료 이름을 확인해 주세요",
            });
          }
        })
        .transform(normalizeIngredientName),
    })
    .superRefine((values, ctx) => {
      if (values.expirationDate !== initialExpirationDate) {
        const date = ingredientExpirationDateSchema.safeParse(
          values.expirationDate,
        );
        if (!date.success) {
          ctx.addIssue({
            code: "custom",
            path: ["expirationDate"],
            message: date.error.issues[0]?.message ?? "유통기한을 확인해주세요",
          });
        }
      }
      if (values.measureType === "WEIGHT" && values.weightValue === null) {
        ctx.addIssue({
          code: "custom",
          path: ["weightValue"],
          message: "무게 또는 부피 값을 입력해주세요",
        });
      }
    })
    .transform((values) => ({
      ...values,
      weightUnit:
        values.measureType === "COUNT"
          ? ("NONE" as const)
          : (values.weightUnit as IngredientWeightUnit),
    }));
}

export const ingredientEditFormSchema = createIngredientEditFormSchema(
  "",
  "",
  "",
);

export type IngredientEditFormInput = z.input<typeof ingredientEditFormSchema>;
export type IngredientEditFormValues = z.output<
  typeof ingredientEditFormSchema
>;

/**
 * 저장 버튼은 값이 실제로 달라졌을 때만 열린다. 처음 값과 한 칸씩 비교하며,
 * 이름은 저장 형태(앞뒤 공백 제거)로 맞춰 본다.
 */
export function hasEditChanges(
  initial: IngredientEditFormInput,
  current: IngredientEditFormInput,
) {
  if (
    normalizeIngredientName(current.name) !==
    normalizeIngredientName(initial.name)
  ) {
    return true;
  }

  if (
    current.category !== initial.category ||
    current.storageType !== initial.storageType ||
    current.expirationDate !== initial.expirationDate
  ) {
    return true;
  }

  if (initial.measureType === "COUNT") {
    return current.quantity !== initial.quantity;
  }

  return (
    current.weightValue !== initial.weightValue ||
    current.weightUnit !== initial.weightUnit
  );
}
