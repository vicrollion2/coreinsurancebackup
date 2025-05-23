import { useState, useEffect } from "react";
import DashboardLayout from '@components/layout';
import RoleCard from '@components/rolesandusers/rolecard';
import AddRoleModal from '@components/rolesandusers/addrolemodal';

const RolesAndUsers = ({ departmentName, listTitle }) => {
    const [roles, setRoles] = useState([]);
    const [users, setUsers] = useState([]);
    const [newRoleName, setNewRoleName] = useState("");
    const [permissions, setPermissions] = useState({});
    const [showRoleModal, setShowRoleModal] = useState(false);
  
    const rolesStorageKey = `${departmentName}-roles`;
    const usersStorageKey = `${departmentName}-users`;
  
    useEffect(() => {
      const storedRoles = JSON.parse(localStorage.getItem(rolesStorageKey)) || [];
      const storedUsers = JSON.parse(localStorage.getItem(usersStorageKey)) || [];
      setRoles(storedRoles);
      setUsers(storedUsers);
    }, [rolesStorageKey, usersStorageKey]);
  
    useEffect(() => {
      localStorage.setItem(rolesStorageKey, JSON.stringify(roles));
    }, [roles, rolesStorageKey]);
  
    useEffect(() => {
      localStorage.setItem(usersStorageKey, JSON.stringify(users));
    }, [users, usersStorageKey]);
  
    const handleAddRole = () => {
      if (!newRoleName.trim()) {
        alert("Role name cannot be empty!");
        return;
      }
  
      setRoles([...roles, { name: newRoleName, permissions }]);
      setNewRoleName("");
      setPermissions({});
      setShowRoleModal(false);
    };
  
    const handleDeleteRole = (roleName) => {
      const associatedUsers = users.filter((user) => user.role === roleName);
  
      if (associatedUsers.length > 0) {
        alert(`Cannot delete role "${roleName}" because it has associated users.`);
        return;
      }
  
      const updatedRoles = roles.filter((role) => role.name !== roleName);
      setRoles(updatedRoles);
    };
  
    return (
      <DashboardLayout>
      <div className="container-xxl flex-grow-1 container-p-y">
        <h2>{departmentName} Department</h2>
        <h4 className="mt-6 mb-1">{listTitle}</h4>
        <p className="mb-8">Find all of your department&apos;s roles and associated users below.</p>
        <div className="row g-6">
          {roles.map((role, index) => (
            <RoleCard
              key={index}
              role={role}
              users={users}
              onDeleteRole={handleDeleteRole}
            />
          ))}
          <div className="col-xl-4 col-lg-6 col-md-6">
            <div className="card h-100">
              <div className="card-body text-center">
                <button
                  className="btn btn-primary"
                  onClick={() => setShowRoleModal(true)}
                >
                  Add Role
                </button>
              </div>
            </div>
          </div>
        </div>
  
        <AddRoleModal
          show={showRoleModal}
          onClose={() => setShowRoleModal(false)}
          onSave={handleAddRole}
          roleName={newRoleName}
          setRoleName={setNewRoleName}
          permissions={permissions}
          togglePermission={(perm) =>
            setPermissions((prev) => ({ ...prev, [perm]: !prev[perm] }))
          }
        />
        </div>
      </DashboardLayout>
    );
  };

  export default RolesAndUsers;
  