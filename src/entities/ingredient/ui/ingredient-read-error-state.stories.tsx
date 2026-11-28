import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { ApiError, InvalidResponseError } from "@/shared/api";

import { IngredientReadErrorState } from "./ingredient-read-error-state";

function apiError(status: number) {
  return new ApiError(status, {
    type: "about:blank",
    title: "error",
    status,
    detail: "error",
    code: `STOCK-${status}-001`,
  });
}

const retryButton = /다시 시도/;

const meta = {
  title: "entities/ingredient/IngredientReadErrorState",
  component: IngredientReadErrorState,
  parameters: { nextjs: { appDirectory: true } },
  args: {
    error: new TypeError("Failed to fetch"),
    resource: "detail",
    isFetching: false,
    failureCount: 1,
    cooldownSeconds: 0,
    onRetry: fn(),
  },
} satisfies Meta<typeof IngredientReadErrorState>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NetworkOffline: Story = {
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      /네트워크|인터넷|연결/,
    );

    await userEvent.click(canvas.getByRole("button", { name: retryButton }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
  },
};

export const ServerError: Story = {
  args: { error: apiError(500) },
  play: async ({ args, canvas }) => {
    const alert = canvas.getByRole("alert");
    await expect(alert).toHaveTextContent(/서버/);
    await expect(alert).not.toHaveTextContent(/네트워크|인터넷/);

    await userEvent.click(canvas.getByRole("button", { name: retryButton }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
  },
};

export const Retrying: Story = {
  args: { error: apiError(500), isFetching: true },
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: /로딩 중/ });
    await expect(button).toBeDisabled();

    await userEvent.click(button);
    await expect(args.onRetry).not.toHaveBeenCalled();
  },
};

export const FailedThreeTimes: Story = {
  args: { error: apiError(500), failureCount: 3 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("잠시 후 다시 시도해 주세요")).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: retryButton }),
    ).toBeEnabled();
  },
};

export const RetryCooldown: Story = {
  args: { error: apiError(500), failureCount: 5, cooldownSeconds: 60 },
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: /60/ });
    await expect(button).toBeDisabled();

    await userEvent.click(button);
    await expect(args.onRetry).not.toHaveBeenCalled();
  },
};

export const LoginExpired: Story = {
  args: { error: apiError(401) },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(/로그인/);
    await expect(canvas.getByRole("link", { name: /로그인/ })).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: retryButton }),
    ).not.toBeInTheDocument();
  },
};

function unavailableStory(status: number): Story {
  return {
    args: { error: apiError(status) },
    play: async ({ canvas }) => {
      await expect(canvas.getByRole("alert")).toBeVisible();
      await expect(canvas.getByRole("link", { name: /냉장고/ })).toBeVisible();
      await expect(
        canvas.queryByRole("button", { name: retryButton }),
      ).not.toBeInTheDocument();
    },
  };
}

export const Deleted = unavailableStory(404);
export const Forbidden = unavailableStory(403);
export const InvalidAddress = unavailableStory(400);

export const MalformedResponse: Story = {
  args: {
    error: new InvalidResponseError("API 성공 응답 형식이 올바르지 않습니다."),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: retryButton }),
    ).not.toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: /새로고침/ }),
    ).toBeVisible();
    await expect(canvas.getByRole("alert")).toHaveTextContent(/버그/);
  },
};
