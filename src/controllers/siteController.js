const { readDeadlinesFromDB } = require('../model');
const { sortDeadlines, enrichDeadline, buildSummary } = require('../utils/deadline');

async function home(req, res) {
  const deadlines = await readDeadlinesFromDB();
  const { status = '', priority = '', q = '' } = req.query;

  let filtered = sortDeadlines(deadlines);
  if (status) filtered = filtered.filter(item => item.status === status);
  if (priority) filtered = filtered.filter(item => item.priority === priority);
  if (q) {
    const keyword = q.trim().toLowerCase();
    filtered = filtered.filter(item =>
      item.title.toLowerCase().includes(keyword) ||
      (item.description || '').toLowerCase().includes(keyword)
    );
  }

  const upcoming = sortDeadlines(deadlines)
    .filter(item => item.status !== 'completed')
    .slice(0, 3)
    .map(enrichDeadline);

  res.render('sites/home', {
    title: 'Deadline Tracker',
    deadlines: filtered.map(enrichDeadline),
    allDeadlinesCount: deadlines.length,
    summary: buildSummary(deadlines),
    upcoming,
    filters: { status, priority, q }
  });
}

function about(req, res) {
  res.render('sites/about', {
    title: 'Giới thiệu Deadline Tracker',
    message: 'Ứng dụng được xây dựng bằng Express, EJS, Tailwind CSS, MongoDB và cơ chế đăng nhập/đăng ký bằng session. Hệ thống có giao diện quản lý trực quan cùng API CRUD để kiểm thử bằng Postman.'
  });
}

module.exports = {
  home,
  about
};
