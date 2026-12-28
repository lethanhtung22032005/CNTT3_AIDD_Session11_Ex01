import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

// Mỗi test dùng tiêu đề riêng để đếm đúng những lịch do chính nó gửi.
const savedWithTitle = async (title) => (await app.listBookings()).filter((booking) => booking.title === title);

test('C1: chặn đặt trùng giờ, lịch cũ còn nguyên', async () => {
  const first = await app.book({title: 'C1 lịch cũ', date: '2099-03-02'});
  assert.equal(first.status, 201);
  const before = await savedWithTitle('C1 lịch cũ');
  assert.equal(before.length, 1);

  const response = await app.book({title: 'C1 lịch chồng', date: '2099-03-02', startTime: '09:30', endTime: '10:30'});

  assert.equal(response.status, 409);
  assert.deepEqual(await savedWithTitle('C1 lịch cũ'), before);
  assert.deepEqual(await savedWithTitle('C1 lịch chồng'), []);
});

test('C2: thiếu nội dung thì từ chối, không lưu', async () => {
  const before = await app.listBookings();

  const response = await app.book({date: '2099-03-03', title: ''});

  assert.equal(response.status, 400);
  assert.deepEqual(await app.listBookings(), before);
});

test('C3: không cho lặp 13 tuần, không lưu buổi nào', async () => {
  const response = await app.book({title: 'C3 lặp 13 tuần', date: '2099-03-04', repeatWeekly: true, weeks: 13});

  assert.equal(response.status, 400);
  assert.deepEqual(await savedWithTitle('C3 lặp 13 tuần'), []);
});

test('C4: hai lịch liền kề đều được nhận', async () => {
  const first = await app.book({title: 'C4 liền kề', date: '2099-03-05', startTime: '09:00', endTime: '10:00'});
  assert.equal(first.status, 201);

  const second = await app.book({title: 'C4 liền kề', date: '2099-03-05', startTime: '10:00', endTime: '11:00'});

  assert.equal(second.status, 201);
  assert.deepEqual(
    (await savedWithTitle('C4 liền kề')).map(({startTime, endTime}) => `${startTime}-${endTime}`),
    ['09:00-10:00', '10:00-11:00'],
  );
});
