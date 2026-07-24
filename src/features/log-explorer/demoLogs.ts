import type { SearchRecord } from "@/services/log-search.service";

const DEMO_PRODUCT_ID = -1;
const DEMO_PROJECT_ID = 101;
const FACILITY_CATEGORY_ID = 201;
const FACILITY_SUB_FEATURE_ID = 202;

export const demoProducts = [
  { id: DEMO_PRODUCT_ID, name: "Savety", product_code: "SAVETY", is_active: true },
];

export const demoProjects = [
  {
    project_id: DEMO_PROJECT_ID,
    product_id: DEMO_PRODUCT_ID,
    project_code: "PROPOTY",
    project_name: "Propoty",
    is_active: true,
  },
];

export const demoEnvironments = [
  {
    environment_id: 301,
    product_id: DEMO_PRODUCT_ID,
    environment_code: "DEV",
    environment_name: "Development",
    is_active: true,
  },
];

export const demoFeatures = [
  {
    category_id: FACILITY_CATEGORY_ID,
    product_id: DEMO_PRODUCT_ID,
    project_id: DEMO_PROJECT_ID,
    parent_id: null,
    category_code: "FACILITY",
    category_name: "Facility",
    level: 1,
    is_active: true,
  },
  {
    category_id: FACILITY_SUB_FEATURE_ID,
    product_id: DEMO_PRODUCT_ID,
    project_id: DEMO_PROJECT_ID,
    parent_id: FACILITY_CATEGORY_ID,
    category_code: "FACILITY",
    category_name: "Facility",
    level: 2,
    is_active: true,
  },
];

const facilityPayload = {
  product_id: DEMO_PRODUCT_ID,
  project_id: DEMO_PROJECT_ID,
  project_name: "Propoty",
  project_code: "PROPOTY",
  category_id: FACILITY_CATEGORY_ID,
  category_name: "Facility",
  category_code: "FACILITY",
  sub_feature_id: FACILITY_SUB_FEATURE_ID,
  sub_feature_name: "Facility",
  sub_feature_code: "FACILITY",
};

export const demoLogs: SearchRecord[] = [
  {
    id: "savety-facility-1",
    log_id: "savety-facility-1",
    product_id: DEMO_PRODUCT_ID,
    environment_id: 301,
    project_id: DEMO_PROJECT_ID,
    category_id: FACILITY_SUB_FEATURE_ID,
    level: "INFO",
    message: "Facility booking confirmed",
    timestamp: "2026-07-23T07:23:19.165Z",
    payload: { ...facilityPayload, level: "INFO", message: "Facility booking confirmed", facility_name: "Tennis Court", booking_status: "CONFIRMED" },
  },
  {
    id: "savety-facility-2",
    log_id: "savety-facility-2",
    product_id: DEMO_PRODUCT_ID,
    environment_id: 301,
    project_id: DEMO_PROJECT_ID,
    category_id: FACILITY_SUB_FEATURE_ID,
    level: "INFO",
    message: "Facility reservation cancelled",
    timestamp: "2026-07-23T07:23:31.159Z",
    payload: { ...facilityPayload, level: "INFO", message: "Facility reservation cancelled", facility_name: "Swimming Pool", booking_status: "CANCELLED" },
  },
  {
    id: "savety-facility-3",
    log_id: "savety-facility-3",
    product_id: DEMO_PRODUCT_ID,
    environment_id: 301,
    project_id: DEMO_PROJECT_ID,
    category_id: FACILITY_SUB_FEATURE_ID,
    level: "WARN",
    message: "Facility maintenance requested",
    timestamp: "2026-07-23T07:23:28.156Z",
    payload: { ...facilityPayload, level: "WARN", message: "Facility maintenance requested", facility_name: "Main Gate", priority: "MEDIUM" },
  },
];