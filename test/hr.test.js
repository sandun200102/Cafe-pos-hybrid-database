import test from 'node:test';import assert from 'node:assert/strict';import {payroll,hrScreen} from '../src/hr.js';
test('daily payroll counts approved unique days and approved extra hours',()=>{const rows=[{date:'2026-11-01',kind:'attendance',approved:true},{date:'2026-11-01',kind:'attendance',approved:true},{date:'2026-11-02',kind:'overtime',amount:2,approved:true},{date:'2026-11-02',kind:'advance',amount:100,approved:true},{date:'2026-11-03',kind:'overtime',amount:5,approved:false}];assert.deepEqual(payroll({salaryType:'Daily',salary:1000,hourRate:200},rows,'2026-11'),{days:1,hours:2,advance:100,basic:1000,extra:400,net:1300})});
test('monthly rate remains fixed',()=>assert.equal(payroll({salaryType:'Monthly',salary:50000},[],'2026-11').net,50000));
test('employee view does not render other employee records',()=>assert.ok(!hrScreen({admin:false,users:[],profiles:[{owner:'other',name:'PRIVATE'}],records:[],owner:'self',month:'2026-11'}).includes('PRIVATE')));

import {personalDashboard} from '../src/security.js';
test('Admin has no personal dashboard; employee roles retain access',()=>{assert.equal(personalDashboard('Admin'),false);assert.equal(personalDashboard(null),false);for(const role of ['Manager','Cashier','Chef','Waiter','Accountant','Custom role'])assert.equal(personalDashboard(role),true)});
