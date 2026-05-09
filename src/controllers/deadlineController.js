const { StatusCodes } = require('http-status-codes');
const { deadlineSchema } = require('../helpers/joi_helpers');
const {
  readDeadlinesFromDB,
  createDeadline,
  updateDeadlineById,
  deleteDeadlineById
} = require('../model');
const { sortDeadlines, enrichDeadline } = require('../utils/deadline');

async function getAll(req, res) {
  const deadlines = await readDeadlinesFromDB();
  const { status, priority, q } = req.query;

  let filtered = deadlines;
  if (status) filtered = filtered.filter(item => item.status === status);
  if (priority) filtered = filtered.filter(item => item.priority === priority);
  if (q) {
    const keyword = q.trim().toLowerCase();
    filtered = filtered.filter(item =>
      item.title.toLowerCase().includes(keyword) ||
      (item.description || '').toLowerCase().includes(keyword)
    );
  }

  res.status(StatusCodes.OK).json({
    message: 'Lấy danh sách deadline thành công',
    total: filtered.length,
    data: sortDeadlines(filtered)
  });
}

async function createPage(req, res) {
  res.render('deadlines/form', {
    title: 'Thêm deadline mới',
    pageTitle: 'Thêm deadline mới',
    subtitle: 'Nhập thông tin công việc để quản lý dữ liệu và kiểm thử API bằng Postman.',
    submitLabel: 'Lưu deadline',
    mode: 'create',
    deadline: {
      title: '',
      description: '',
      due_date: '',
      priority: 'medium',
      status: 'pending'
    }
  });
}

async function detailPage(req, res) {
  const id = Number(req.params.id);
  const deadlines = await readDeadlinesFromDB();
  const deadline = deadlines.find(item => item.id === id);

  if (!deadline) {
    return res.status(StatusCodes.NOT_FOUND).render('sites/about', {
      title: 'Không tìm thấy deadline',
      message: 'Deadline bạn tìm không tồn tại hoặc đã bị xóa.'
    });
  }

  res.render('deadlines/detail', {
    title: deadline.title,
    deadline: enrichDeadline(deadline)
  });
}

async function editPage(req, res) {
  const id = Number(req.params.id);
  const deadlines = await readDeadlinesFromDB();
  const deadline = deadlines.find(item => item.id === id);

  if (!deadline) {
    return res.status(StatusCodes.NOT_FOUND).render('sites/about', {
      title: 'Không tìm thấy deadline',
      message: 'Không thể chỉnh sửa vì deadline không tồn tại.'
    });
  }

  res.render('deadlines/form', {
    title: `Chỉnh sửa - ${deadline.title}`,
    pageTitle: 'Cập nhật deadline',
    subtitle: 'Chỉnh sửa thông tin để đồng bộ giữa giao diện và API.',
    submitLabel: 'Lưu thay đổi',
    mode: 'edit',
    deadline: {
      ...deadline,
      due_date: enrichDeadline(deadline).dueDateValue
    }
  });
}

async function create(req, res) {
  const { error, value } = deadlineSchema.validate(req.body);
  if (error) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: error.details[0].message });
  }

  const newDeadline = await createDeadline(value);
  res.status(StatusCodes.CREATED).json({
    message: 'Tạo deadline thành công',
    data: newDeadline
  });
}

async function getDetailById(req, res) {
  const id = Number(req.params.id);
  const deadlines = await readDeadlinesFromDB();
  const deadline = deadlines.find(item => item.id === id);

  if (!deadline) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: 'Không tìm thấy deadline' });
  }

  res.status(StatusCodes.OK).json({
    message: 'Lấy chi tiết deadline thành công',
    data: deadline
  });
}

async function update(req, res) {
  const id = Number(req.params.id);
  const { error, value } = deadlineSchema.validate(req.body);

  if (error) {
    return res.status(StatusCodes.BAD_REQUEST).json({ message: error.details[0].message });
  }

  const updated = await updateDeadlineById(id, value);
  if (!updated) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: 'Không tìm thấy deadline' });
  }

  res.status(StatusCodes.OK).json({
    message: 'Cập nhật deadline thành công',
    data: updated
  });
}

async function remove(req, res) {
  const id = Number(req.params.id);
  const deleted = await deleteDeadlineById(id);

  if (!deleted) {
    return res.status(StatusCodes.NOT_FOUND).json({ message: 'Không tìm thấy deadline' });
  }

  res.status(StatusCodes.OK).json({
    message: 'Xóa deadline thành công',
    data: deleted
  });
}

module.exports = {
  getAll,
  createPage,
  detailPage,
  editPage,
  create,
  getDetailById,
  update,
  remove
};