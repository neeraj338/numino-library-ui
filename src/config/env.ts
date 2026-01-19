/**
 * Environment configuration
 * All environment variables are accessed through this centralized config
 */

interface AppConfig {
  // gRPC Configuration
  grpcEndpoint: string;

  // Pagination Configuration
  pagination: {
    minPageSize: number;
    maxPageSize: number;
    defaultPageSizeBooks: number;
    defaultPageSizeMembers: number;
    defaultPageSizeBorrows: number;
  };

  // Validation Configuration
  validation: {
    minPages: number;
    minPrice: number;
  };

  // Development Server Configuration
  devServer: {
    port: number;
  };
}

/**
 * Parse environment variable as number with fallback
 */
const getEnvNumber = (key: string, fallback: number): number => {
  const value = import.meta.env[key];
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? fallback : parsed;
};

/**
 * Parse environment variable as string with fallback
 */
const getEnvString = (key: string, fallback: string): string => {
  return import.meta.env[key] || fallback;
};

/**
 * Application configuration object
 * Validates and provides type-safe access to environment variables
 */
export const config: AppConfig = {
  grpcEndpoint: getEnvString("VITE_GRPC_ENDPOINT", "http://localhost:8080"),

  pagination: {
    minPageSize: getEnvNumber("VITE_PAGE_SIZE_MIN", 1),
    maxPageSize: getEnvNumber("VITE_PAGE_SIZE_MAX", 100),
    defaultPageSizeBooks: getEnvNumber("VITE_DEFAULT_PAGE_SIZE_BOOKS", 6),
    defaultPageSizeMembers: getEnvNumber("VITE_DEFAULT_PAGE_SIZE_MEMBERS", 10),
    defaultPageSizeBorrows: getEnvNumber("VITE_DEFAULT_PAGE_SIZE_BORROWS", 10),
  },

  validation: {
    minPages: getEnvNumber("VITE_MIN_PAGES", 1),
    minPrice: getEnvNumber("VITE_MIN_PRICE", 0),
  },

  devServer: {
    port: getEnvNumber("VITE_DEV_SERVER_PORT", 5173),
  },
};

/**
 * Validate configuration on module load
 */
const validateConfig = () => {
  if (!config.grpcEndpoint) {
    throw new Error("VITE_GRPC_ENDPOINT is required");
  }

  if (config.pagination.minPageSize < 1) {
    throw new Error("VITE_PAGE_SIZE_MIN must be at least 1");
  }

  if (config.pagination.maxPageSize < config.pagination.minPageSize) {
    throw new Error(
      "VITE_PAGE_SIZE_MAX must be greater than or equal to VITE_PAGE_SIZE_MIN"
    );
  }

  console.log("✓ Configuration loaded successfully");
  console.log("  gRPC Endpoint:", config.grpcEndpoint);
  console.log(
    "  Page Size Range:",
    `${config.pagination.minPageSize}-${config.pagination.maxPageSize}`
  );
};

// Validate configuration when module is imported
validateConfig();

export default config;
