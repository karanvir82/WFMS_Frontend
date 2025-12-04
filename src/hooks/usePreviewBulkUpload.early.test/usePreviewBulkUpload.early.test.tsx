import httpClient from "@/lib/api/httpClient";
import { PreviewPayload, PreviewResponse } from "@/types/BulkUpload";
import { useMutation } from "@tanstack/react-query";
import { usePreviewBulkUpload } from "../usePreviewBulkUpload";

// src/hooks/usePreviewBulkUpload.test.tsx
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import "@testing-library/jest-dom";

// src/hooks/usePreviewBulkUpload.test.tsx
// Mock httpClient
jest.mock("@/lib/api/httpClient", () => ({
  post: jest.fn(),
}));

// Mock useMutation from react-query
jest.mock("@tanstack/react-query", () => {
  const actual = jest.requireActual("@tanstack/react-query");
  return {
    ...actual,
    useMutation: jest.fn(),
  };
});

// Helper test component to use the hook
const TestComponent: React.FC<{
  payload: PreviewPayload;
  onSuccess?: (data: PreviewResponse) => void;
  onError?: (error: Error) => void;
}> = ({ payload, onSuccess, onError }) => {
  const mutation = usePreviewBulkUpload();

  return (
    <div>
      <button
        onClick={() =>
          mutation.mutate(payload, {
            onSuccess,
            onError,
          })
        }
        data-testid="mutate-btn"
      >
        Preview Bulk Upload
      </button>
      <div data-testid="status">{mutation.status}</div>
      {mutation.isLoading && <div data-testid="loading">Loading...</div>}
      {mutation.isError && (
        <div data-testid="error">{mutation.error?.message}</div>
      )}
      {mutation.isSuccess && (
        <div data-testid="success">{JSON.stringify(mutation.data)}</div>
      )}
    </div>
  );
};

describe("usePreviewBulkUpload() usePreviewBulkUpload method", () => {
  // Happy Path Tests
  describe("Happy paths", () => {
    beforeEach(() => {
      // Reset mocks before each test
      jest.clearAllMocks();
    });

    test("should successfully preview bulk upload with valid payload", async () => {
      // This test aims to verify that the hook correctly calls httpClient.post and handles a successful response.
      const mockResponse: PreviewResponse = {
        preview: [{ id: "1", name: "Test" }],
        total: 1,
      };
      (httpClient.post as jest.Mock).mockResolvedValue({ data: mockResponse });

      // Simulate react-query's useMutation behavior
      (useMutation as jest.Mock).mockImplementation(({ mutationFn }) => {
        return {
          mutate: async (payload: PreviewPayload, { onSuccess }: any) => {
            const data = await mutationFn(payload);
            onSuccess && onSuccess(data);
          },
          status: "idle",
          isLoading: false,
          isError: false,
          isSuccess: false,
          data: undefined,
          error: undefined,
        };
      });

      const payload: PreviewPayload = {
        file_id: "file123",
        mapped_columns: { col1: "name" },
      };

      const handleSuccess = jest.fn();

      render(<TestComponent payload={payload} onSuccess={handleSuccess} />);

      fireEvent.click(screen.getByTestId("mutate-btn"));

      await waitFor(() => {
        expect(httpClient.post).toHaveBeenCalledWith(
          "/site/bulk/preview",
          payload,
        );
        expect(handleSuccess).toHaveBeenCalledWith(mockResponse);
      });
    });

    test("should update status and show loading indicator during mutation", async () => {
      // This test aims to verify that the loading state is displayed when the mutation is in progress.
      (useMutation as jest.Mock).mockImplementation(() => ({
        mutate: jest.fn(),
        status: "loading",
        isLoading: true,
        isError: false,
        isSuccess: false,
        data: undefined,
        error: undefined,
      }));

      render(
        <TestComponent
          payload={{ file_id: "file123", mapped_columns: { col1: "name" } }}
        />,
      );

      expect(screen.getByTestId("loading")).toBeInTheDocument();
      expect(screen.getByTestId("status")).toHaveTextContent("loading");
    });

    test("should display success data when mutation is successful", async () => {
      // This test aims to verify that the success state and returned data are displayed after a successful mutation.
      const mockResponse: PreviewResponse = {
        preview: [{ id: "1", name: "Test" }],
        total: 1,
      };
      (useMutation as jest.Mock).mockImplementation(() => ({
        mutate: jest.fn(),
        status: "success",
        isLoading: false,
        isError: false,
        isSuccess: true,
        data: mockResponse,
        error: undefined,
      }));

      render(
        <TestComponent
          payload={{ file_id: "file123", mapped_columns: { col1: "name" } }}
        />,
      );

      expect(screen.getByTestId("success")).toHaveTextContent(
        JSON.stringify(mockResponse),
      );
      expect(screen.getByTestId("status")).toHaveTextContent("success");
    });
  });

  // Edge Case Tests
  describe("Edge cases", () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    test("should handle error response from httpClient.post", async () => {
      // This test aims to verify that the hook correctly handles and displays errors from the mutation function.
      const mockError = new Error("Network error");
      (httpClient.post as jest.Mock).mockRejectedValue(mockError);

      (useMutation as jest.Mock).mockImplementation(({ mutationFn }) => {
        return {
          mutate: async (payload: PreviewPayload, { onError }: any) => {
            try {
              await mutationFn(payload);
            } catch (err) {
              onError && onError(err);
            }
          },
          status: "idle",
          isLoading: false,
          isError: false,
          isSuccess: false,
          data: undefined,
          error: undefined,
        };
      });

      const payload: PreviewPayload = {
        file_id: "file123",
        mapped_columns: { col1: "name" },
      };

      const handleError = jest.fn();

      render(<TestComponent payload={payload} onError={handleError} />);

      fireEvent.click(screen.getByTestId("mutate-btn"));

      await waitFor(() => {
        expect(httpClient.post).toHaveBeenCalledWith(
          "/site/bulk/preview",
          payload,
        );
        expect(handleError).toHaveBeenCalledWith(mockError);
      });
    });

    test("should handle empty mapped_columns in payload", async () => {
      // This test aims to verify that the hook can handle a payload with an empty mapped_columns object.
      const mockResponse: PreviewResponse = {
        preview: [],
        total: 0,
      };
      (httpClient.post as jest.Mock).mockResolvedValue({ data: mockResponse });

      (useMutation as jest.Mock).mockImplementation(({ mutationFn }) => {
        return {
          mutate: async (payload: PreviewPayload, { onSuccess }: any) => {
            const data = await mutationFn(payload);
            onSuccess && onSuccess(data);
          },
          status: "idle",
          isLoading: false,
          isError: false,
          isSuccess: false,
          data: undefined,
          error: undefined,
        };
      });

      const payload: PreviewPayload = {
        file_id: "file123",
        mapped_columns: {},
      };

      const handleSuccess = jest.fn();

      render(<TestComponent payload={payload} onSuccess={handleSuccess} />);

      fireEvent.click(screen.getByTestId("mutate-btn"));

      await waitFor(() => {
        expect(httpClient.post).toHaveBeenCalledWith(
          "/site/bulk/preview",
          payload,
        );
        expect(handleSuccess).toHaveBeenCalledWith(mockResponse);
      });
    });

    test("should handle large mapped_columns object", async () => {
      // This test aims to verify that the hook can handle a payload with a large mapped_columns object.
      const largeMappedColumns: Record<string, string> = {};
      for (let i = 0; i < 100; i++) {
        largeMappedColumns[`col${i}`] = `field${i}`;
      }
      const mockResponse: PreviewResponse = {
        preview: Array(100).fill({ id: "bulk", name: "BulkTest" }),
        total: 100,
      };
      (httpClient.post as jest.Mock).mockResolvedValue({ data: mockResponse });

      (useMutation as jest.Mock).mockImplementation(({ mutationFn }) => {
        return {
          mutate: async (payload: PreviewPayload, { onSuccess }: any) => {
            const data = await mutationFn(payload);
            onSuccess && onSuccess(data);
          },
          status: "idle",
          isLoading: false,
          isError: false,
          isSuccess: false,
          data: undefined,
          error: undefined,
        };
      });

      const payload: PreviewPayload = {
        file_id: "file123",
        mapped_columns: largeMappedColumns,
      };

      const handleSuccess = jest.fn();

      render(<TestComponent payload={payload} onSuccess={handleSuccess} />);

      fireEvent.click(screen.getByTestId("mutate-btn"));

      await waitFor(() => {
        expect(httpClient.post).toHaveBeenCalledWith(
          "/site/bulk/preview",
          payload,
        );
        expect(handleSuccess).toHaveBeenCalledWith(mockResponse);
      });
    });

    test("should handle file_id with special characters", async () => {
      // This test aims to verify that the hook can handle a file_id containing special characters.
      const mockResponse: PreviewResponse = {
        preview: [{ id: "1", name: "SpecialChar" }],
        total: 1,
      };
      (httpClient.post as jest.Mock).mockResolvedValue({ data: mockResponse });

      (useMutation as jest.Mock).mockImplementation(({ mutationFn }) => {
        return {
          mutate: async (payload: PreviewPayload, { onSuccess }: any) => {
            const data = await mutationFn(payload);
            onSuccess && onSuccess(data);
          },
          status: "idle",
          isLoading: false,
          isError: false,
          isSuccess: false,
          data: undefined,
          error: undefined,
        };
      });

      const payload: PreviewPayload = {
        file_id: "file@#$_-id",
        mapped_columns: { col1: "name" },
      };

      const handleSuccess = jest.fn();

      render(<TestComponent payload={payload} onSuccess={handleSuccess} />);

      fireEvent.click(screen.getByTestId("mutate-btn"));

      await waitFor(() => {
        expect(httpClient.post).toHaveBeenCalledWith(
          "/site/bulk/preview",
          payload,
        );
        expect(handleSuccess).toHaveBeenCalledWith(mockResponse);
      });
    });
  });
});
