import { definePrismaConfig } from "prisma/config";

export default definePrismaConfig({
  orm: {
    adapter: "prisma-client-js",
    family: "relational",
    target: "postgresql",
  },
});