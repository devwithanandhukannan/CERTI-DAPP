import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {network} from "hardhat";
import { log } from "node:console";
import { getContractAddress } from "viem";
import CertiApp from "../ignition/modules/CertiApp.js";
// module start cheyyunnath describe vech ahn

describe ("Cert",async function(){
    const {viem,networkHelpers}= await network.create();

   async function deployContract(){
        const [admin, other]= await viem.getWalletClients();
        const cert=await viem.deployContract("CertiApp")
        return{cert,admin,other};
                
    }
    // check the user0 have multiple transaction check the first transaction == deployed transaction
    it ("Should be deployedd by admin", async function(){
        const {cert,admin}=await networkHelpers.loadFixture(deployContract);

        const cA= getContractAddress({
            from:admin.account.address,
            nonce:0n
        })
        assert.equal( cert.address, cA.toLowerCase())

    })
    it("should be able to read and write data", async function () {
        const { cert } = await networkHelpers.loadFixture(deployContract);

            await cert.write.setCertificate([
                "hacker",
                "afdf",
                "A",
                "11-03-2003",
        ]);
        const certiDetails = await cert.read.certificates([1n]);
        assert.equal(certiDetails[0],"hacker")
        assert.equal(certiDetails[1],"afdf")
        assert.equal(certiDetails[2],"A")
        assert.equal(certiDetails[3],"11-03-2003")
    });
    it("check revert is working or not", async function () {
        const { cert,admin, other } = await networkHelpers.loadFixture(deployContract);

            await viem.assertions.revertWith(cert.write.setCertificate(["temp", "BCA", "A", "11/03/2003"],{ account: other.account }),"You are not admin"
    );
});
    // deployContract();
})