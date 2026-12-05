import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { addDaysToIsoDate } from "@/features/select-expiration-date";
import { getTodayInSeoul } from "@/shared/lib/seoul-date";

import {
  createIngredientEditFormSchema,
  type IngredientEditFormInput,
  type IngredientEditFormValues,
} from "../model/ingredient-edit-form-schema";

export const EDIT_FORM_ID = "ingredient-edit-form";

export const countItem: IngredientEditFormInput = {
  name: "우유",
  category: "DAIRY",
  measureType: "COUNT",
  storageType: "REFRIGERATED",
  quantity: "2",
  weightValue: "",
  weightUnit: "G",
  expirationDate: addDaysToIsoDate(getTodayInSeoul(), 7),
};

export const weightItem: IngredientEditFormInput = {
  ...countItem,
  name: "쌀",
  category: "GRAINS_NOODLE",
  measureType: "WEIGHT",
  quantity: "1",
  weightValue: "500",
};

export const expiredItem: IngredientEditFormInput = {
  ...countItem,
  expirationDate: addDaysToIsoDate(getTodayInSeoul(), -3),
};

export function EditForm({
  initialValues,
  children,
}: {
  initialValues: IngredientEditFormInput;
  children: ReactNode;
}) {
  const form = useForm<
    IngredientEditFormInput,
    unknown,
    IngredientEditFormValues
  >({
    resolver: zodResolver(
      createIngredientEditFormSchema(
        initialValues.expirationDate,
        initialValues.name,
        initialValues.weightValue,
      ),
    ),
    mode: "onChange",
    defaultValues: initialValues,
  });
  return (
    <FormProvider {...form}>
      <form id={EDIT_FORM_ID} noValidate>
        {children}
      </form>
    </FormProvider>
  );
}
