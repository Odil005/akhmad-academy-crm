import { expect, it } from "vitest";
import { salaryEntry } from "../src/lib/salary-entry";
it("qisman oylik va zametka", () => expect(salaryEntry(1000000,300000," Avans ")).toEqual({paid_amount:300000,note:"Avans",status:"pending"}));
it("to‘liq oylik", () => expect(salaryEntry(1000000,1000000,"").status).toBe("paid"));
it("manfiy summa rad etiladi", () => expect(() => salaryEntry(1000000,-1,"")).toThrow());
