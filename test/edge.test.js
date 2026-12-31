const test = require('node:test');
const assert = require('node:assert/strict');
const tasks = require('../data/tasks.json');
const { parseTaskFilter, filterTasks } = require('../src/utils/task-filter');

test('biên: due_to là ngày không có thật phải báo lỗi (tiêu chí 15)', () => {
  const result = parseTaskFilter(new URLSearchParams('due_to=2026-02-30'));
  assert.ok(result.error);
});

test('biên: khoảng hạn một ngày due_from bằng due_to vẫn hợp lệ và tính cả hai đầu (tiêu chí 11, 16)', () => {
  const parsed = parseTaskFilter(new URLSearchParams('due_from=2026-12-10&due_to=2026-12-10'));
  assert.equal(parsed.error, undefined);
  assert.deepEqual(filterTasks(tasks, parsed.filter).map(t => t.id), [2]);
});

test('biên: assignee_id=0 không phải số nguyên dương nên báo lỗi (tiêu chí 14)', () => {
  const result = parseTaskFilter(new URLSearchParams('assignee_id=0'));
  assert.ok(result.error);
});

test('biên: assignee_id không có trong nhóm không báo lỗi và trả mảng rỗng (tiêu chí 13)', () => {
  const parsed = parseTaskFilter(new URLSearchParams('assignee_id=9'));
  assert.equal(parsed.error, undefined);
  assert.equal(parsed.filter.assigneeId, 9);
  assert.deepEqual(filterTasks(tasks, parsed.filter), []);
});

test('biên: ô tìm chỉ có dấu cách coi như rỗng, trả đủ sáu việc (tiêu chí 5, 6)', () => {
  const parsed = parseTaskFilter(new URLSearchParams('q=   '));
  assert.equal(parsed.error, undefined);
  assert.deepEqual(filterTasks(tasks, parsed.filter).map(t => t.id), [1, 2, 3, 4, 5, 6]);
});
