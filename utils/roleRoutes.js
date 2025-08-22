// roleRoutes.js
export const roleRoutes = {
    administration: [
      "/dashboard/superadmin",
      "/dashboard/superadmin/settings",
      "/dashboard/superadmin/users",
    ],
    marketers: [
      "/dashboard/marketers",
      "/dashboard/marketers/campaigns",
      "/dashboard/marketers/analytics",
    ],
    thirdparty: [
      "/dashboard/thirdpartycheck",
      "/dashboard/marketers/campaigns",
      "/dashboard/marketers/analytics",
    ],
    user: [
      "/dashboard/marketers/userdashboard",
      "/dashboard/marketers/userprofile",
    ],
    underwriting: [
      "/dashboard/underwriters",
      "/dashboard/marketers/userprofile",
    ],
    customerservice: [
      "/dashboard/customerservice",
      "/dashboard/customerservice/userprofile",
    ],
    agents: [
      "/dashboard/agents",
      "/dashboard/admindashboard",
      "/dashboard/agents/profile",
    ],

    finance:[
      "/dashboard/finance",
      "/dashboard/finance/profile",
    ],
    brokers: [
      "/dashboard/brokers",
      "/dashboard/brokers/analytics",
    ],
    // More roles...
  };
  