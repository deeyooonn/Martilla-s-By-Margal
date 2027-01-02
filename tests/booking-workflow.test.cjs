require('./register-typescript.cjs');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {updateBooking}=require('../src/lib/booking-workflow.ts');
const now=new Date('2030-01-01T00:00:00Z');
function fixture(court='MARTA') { return {bookings:['a','b'].map(reference=>({reference,court,dateLabel:'2030-01-02',timeLabel:'10:00 AM to 11:00 AM',status:'Pending Approval',paymentMethod:'Pay at venue'})),slots:[],blockedDays:{}}; }
test('pending requests leave courts open; staff confirmation books and closes competitors',()=>{const db=fixture();assert.equal(db.slots.length,0);assert.equal(updateBooking(db,'a','confirm',now).ok,true);assert.equal(db.bookings[0].status,'Confirmed');assert.equal(db.bookings[1].status,'Declined');assert.equal(db.slots[0].status,'Booked');assert.equal(db.bookings[0].paymentExpiresAt,undefined);assert.equal(updateBooking(db,'b','confirm',now).ok,false);});
test('both courts are reserved atomically and cancellation frees both',()=>{const db=fixture('BOTH');assert.equal(updateBooking(db,'a','accept',now).ok,true);assert.equal(db.slots.length,2);assert.equal(updateBooking(db,'a','confirm',now).ok,true);assert.equal(db.slots.length,2);updateBooking(db,'a','cancel',now);assert.equal(db.slots.length,0);assert.equal(updateBooking(db,'a','confirm',now).ok,false);});
test('blocked and past dates cannot be confirmed',()=>{const db=fixture();db.blockedDays['2030-01-02']=true;assert.equal(updateBooking(db,'a','confirm',now).ok,false);delete db.blockedDays['2030-01-02'];assert.equal(updateBooking(db,'a','confirm',new Date('2031-01-01')).ok,false);});
