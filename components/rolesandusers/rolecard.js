const RoleCard = ({ role, users, onEditRole, onDeleteRole }) => {
  const userCount = users.filter((user) => user.role === role.name).length;
  const displayedUsers = users.filter((user) => user.role === role.name).slice(0, 3);

  const handleDeleteRole = () => {
    const associatedUsers = users.filter((user) => user.role === role.name);

    if (associatedUsers.length > 0) {
      alert(`Cannot delete role "${role.name}" because it has associated users.`);
      return;
    }

    onDeleteRole(role.name); // Call the delete handler passed as prop
  };

  return (
    <div className="col-xl-4 col-lg-6 col-md-6">
      <div className="card">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <p className="mb-0">Total {userCount} users</p>
            <ul className="list-unstyled d-flex align-items-center avatar-group mb-0">
              {displayedUsers.map((user, idx) => (
                <li
                  key={idx}
                  data-bs-toggle="tooltip"
                  data-popup="tooltip-custom"
                  data-bs-placement="top"
                  title={user.name}
                  className="avatar pull-up"
                >
                  <img
                    className="rounded-circle"
                    src={`https://i.pravatar.cc/150?img=${idx + 1}`}
                    alt="Avatar"
                  />
                </li>
              ))}
              {userCount > 3 && (
                <li className="avatar">
                  <span
                    className="avatar-initial rounded-circle pull-up bg-lighter text-body"
                    data-bs-toggle="tooltip"
                    title={`+${userCount - 3} more`}
                  >
                    +{userCount - 3}
                  </span>
                </li>
              )}
            </ul>
          </div>
          <div className="d-flex justify-content-between align-items-center">
            <div className="role-heading">
              <h5 className="mb-1">{role.name}</h5>
              <button onClick={() => onEditRole(role)} className="btn btn-link p-0">
                Edit Department
              </button>
            </div>
            <button onClick={handleDeleteRole} className="btn btn-danger btn-sm">
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleCard;
