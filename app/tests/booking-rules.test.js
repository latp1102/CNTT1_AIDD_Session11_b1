import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
before(async () => { app = await startTestServer(); });
after(async () => { await app.stop(); });

test('C1: chặn đặt trùng giờ và giữ nguyên lịch cũ', async () => {
  const first = await app.book({
    date: '2099-03-02',
    startTime: '09:00',
    endTime: '10:00',
    title: 'Lịch gốc',
  });
  assert.equal(first.status, 201);

  const second = await app.book({
    date: '2099-03-02',
    startTime: '09:30',
    endTime: '10:30',
    title: 'Lịch trùng giờ',
  });
  assert.equal(second.status, 409);

  const bookingsOnDate = (await app.listBookings()).filter((b) => b.date === '2099-03-02');
  assert.equal(bookingsOnDate.length, 1);
  assert.equal(bookingsOnDate[0].title, 'Lịch gốc');
  assert.equal(bookingsOnDate[0].startTime, '09:00');
  assert.equal(bookingsOnDate[0].endTime, '10:00');
  assert.equal(bookingsOnDate[0].status, 'booked');
});

test('C2: thiếu nội dung thì từ chối 400 và không lưu', async () => {
  const response = await app.book({date: '2099-03-03', title: ''});
  assert.equal(response.status, 400);

  const bookingsOnDate = (await app.listBookings()).filter((b) => b.date === '2099-03-03');
  assert.equal(bookingsOnDate.length, 0);
});

test('C3: không cho lặp quá 12 tuần (từ chối 400 và không lưu buổi nào)', async () => {
  const beforeCount = (await app.listBookings()).length;
  const response = await app.book({
    date: '2099-03-04',
    repeatWeekly: true,
    weeks: 13,
    title: 'Họp lặp 13 tuần',
  });
  assert.equal(response.status, 400);

  const afterCount = (await app.listBookings()).length;
  assert.equal(afterCount, beforeCount);
});

test('C4: hai lịch liền kề đều được nhận (201)', async () => {
  const first = await app.book({
    date: '2099-03-05',
    startTime: '09:00',
    endTime: '10:00',
    title: 'Ca sáng 1',
  });
  assert.equal(first.status, 201);

  const second = await app.book({
    date: '2099-03-05',
    startTime: '10:00',
    endTime: '11:00',
    title: 'Ca sáng 2',
  });
  assert.equal(second.status, 201);

  const bookingsOnDate = (await app.listBookings()).filter((b) => b.date === '2099-03-05');
  assert.equal(bookingsOnDate.length, 2);
  assert.deepEqual(
    bookingsOnDate.map((b) => [b.startTime, b.endTime, b.title]),
    [
      ['09:00', '10:00', 'Ca sáng 1'],
      ['10:00', '11:00', 'Ca sáng 2'],
    ],
  );
});
