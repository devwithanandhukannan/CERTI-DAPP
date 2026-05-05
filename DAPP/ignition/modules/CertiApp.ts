import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("CertiAppModule", (m) => {
  const certiApp = m.contract("CertiApp");
  return { certiApp };
});