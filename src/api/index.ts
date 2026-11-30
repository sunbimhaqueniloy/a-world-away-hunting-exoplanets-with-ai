import { httpClient } from "./httpClient";
import { mockClient } from "./mockClient";

export const usingMock = import.meta.env.VITE_USE_MOCK !== "false";
export const api = usingMock ? mockClient : httpClient;
export * from "./types";
