const statuses = ['todo', 'in-progress', 'done'];

function isValidDate(value) {
  if (typeof value !== 'string') {
    return false;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(value);
  if (isNaN(date.getTime())) {
    return false;
  }
  return date.toISOString().slice(0, 10) === value;
}

function validateTask(body, partial) {
  const errors = [];
  const data = {};

  if (body.title === undefined) {
    if (!partial) {
      errors.push('title is required');
    }
  } else if (typeof body.title !== 'string' || body.title.length < 1 || body.title.length > 100) {
    errors.push('title must be a string with 1-100 characters');
  } else {
    data.title = body.title;
  }

  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      errors.push('description must be a string');
    } else {
      data.description = body.description;
    }
  }

  if (body.status === undefined) {
    if (!partial) {
      errors.push('status is required');
    }
  } else if (!statuses.includes(body.status)) {
    errors.push('status must be one of: todo, in-progress, done');
  } else {
    data.status = body.status;
  }

  if (body.dueDate === undefined) {
    if (!partial) {
      errors.push('dueDate is required');
    }
  } else if (!isValidDate(body.dueDate)) {
    errors.push('dueDate must be a valid date in format YYYY-MM-DD');
  } else {
    data.dueDate = body.dueDate;
  }

  return { errors: errors, data: data };
}

module.exports = { validateTask };