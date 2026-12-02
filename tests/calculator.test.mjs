import test from 'node:test';
import assert from 'node:assert/strict';
import { calculate, parseMoney } from '../src/domain/calculator.ts';
import { duration } from '../src/presentation/formatters.ts';
const profile={incomeCents:400000,workCostsCents:0,fixedExpensesCents:0,useDisposable:false,hoursPerWeek:40,daysPerWeek:5,commuteMinutesPerDay:0,includeCommute:false,basis:'average',manualMonthlyHours:200};
const purchase={priceCents:35000,kind:'once',installments:1};
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,`${actual} != ${expected}`);
test('annualized time uses 52/12, preserving unrounded hourly rate',()=>{const r=calculate(profile,purchase);close(r.monthlyHours,173.33333333333334);close(r.workMinutes,910);assert.equal(duration(r.workMinutes),'15h 10min');});
test('explicit monthly hours and payroll divisor are independent from weekly average',()=>{close(calculate({...profile,basis:'exact',manualMonthlyHours:160},purchase).workMinutes,840);close(calculate({...profile,basis:'payroll',manualMonthlyHours:220},purchase).workMinutes,1155);});
test('commute and costs reflect time and available income without duplicate deductions',()=>{const r=calculate({...profile,workCostsCents:40000,includeCommute:true,commuteMinutesPerDay:60},purchase);close(r.monthlyHours,195);close(r.availableCents,360000);close(r.workMinutes,1137.5);});
test('disposable income only subtracts fixed expenses when enabled',()=>{assert.equal(calculate({...profile,fixedExpensesCents:150000},purchase).availableCents,400000);assert.equal(calculate({...profile,useDisposable:true,fixedExpensesCents:150000},purchase).availableCents,250000);});
test('installments expose whole financial commitment',()=>{const r=calculate(profile,{priceCents:9990,kind:'installments',installments:12});assert.equal(r.totalCents,119880);assert.equal(r.annualCents,null);});
test('recurring purchase exposes 12 months and permits zero-price purchase',()=>{const r=calculate(profile,{priceCents:4000,kind:'monthly',installments:1});assert.equal(r.annualCents,48000);close(r.annualMinutes,r.workMinutes*12);assert.equal(calculate(profile,{...purchase,priceCents:0}).workMinutes,0);});
test('money parsing is exact in cents and accepts decimal comma',()=>{assert.equal(parseMoney('999,99'),99999);assert.equal(parseMoney('0.01'),1);assert.equal(parseMoney('100'),10000);for(const value of ['1.000,00','1e3','-1','NaN','','1.999'])assert.throws(()=>parseMoney(value));});
test('invalid and exhausted income cannot produce misleading results',()=>{for(const change of [{incomeCents:0},{incomeCents:NaN},{hoursPerWeek:0},{daysPerWeek:8},{workCostsCents:400000},{manualMonthlyHours:Infinity}]) assert.throws(()=>calculate({...profile,...change},purchase));assert.throws(()=>calculate(profile,{...purchase,installments:1.2}));});
test('percentages above 100 remain truthful and minutes round upward',()=>{assert.equal(calculate(profile,{...purchase,priceCents:800000}).incomePercent,200);assert.equal(duration(0),'0 min');assert.equal(duration(.1),'menos de 1 min');assert.equal(duration(59.9),'1h');});

test('floating point residue does not add an artificial minute',()=>{assert.equal(duration(60.00000000000001),'1h');assert.equal(duration(60.001),'1h 1min');});
