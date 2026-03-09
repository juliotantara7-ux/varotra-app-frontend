import { useEffect, useState } from "react";
import {
  fetchUsers,
  deleteUser,
  updateUser,
  type UserResponse,
} from "../features/users/userAPI";

import "../styles/users.css";

export default function UsersPage() {
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserResponse | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const token = localStorage.getItem("access") || "";

  /* ======================
     LOAD USERS
  ====================== */
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await fetchUsers(token);
        setUsers(data);
      } catch (err) {
        console.error(err);
        setError("❌ Impossible de charger les utilisateurs.");
      } finally {
        setLoading(false);
      }
    };
    loadUsers();
  }, [token]);

  /* ======================
     DELETE USER
  ====================== */
  const handleDelete = async (id: number) => {
    if (!window.confirm("Supprimer cet utilisateur ?")) return;

    try {
      await deleteUser(id, token);
      setUsers(users.filter((u) => u.id !== id));
      setSuccessMessage("✅ Utilisateur supprimé avec succès !");
    } catch (err) {
      console.error(err);
      alert("Erreur suppression utilisateur");
    }
  };

  /* ======================
     OPEN EDIT MODAL
  ====================== */
  const handleEdit = (user: UserResponse) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  /* ======================
     SAVE UPDATE
  ====================== */
  const handleSave = async () => {
    if (!selectedUser) return;

    try {
      const updated = await updateUser(selectedUser, token);
      setUsers(users.map((u) => (u.id === updated.id ? updated : u)));
      setShowModal(false);
      setSuccessMessage("✅ Utilisateur modifié avec succès !");
    } catch (err) {
      console.error(err);
      alert("Erreur modification utilisateur");
    }
  };

  /* ======================
     AUTO-HIDE SUCCESS MESSAGE
  ====================== */
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  /* ======================
     STATES
  ====================== */
  if (loading) return <p>Chargement...</p>;
  if (error) return <h1>{error}</h1>;

  /* ======================
     UI
  ====================== */
  return (
    <div className="users-page">
      <h2>Gestion des utilisateurs</h2>

      {/* ✅ Message de confirmation */}
      {successMessage && <div className="success-message">{successMessage}</div>}

      <table className="users-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nom</th>
            <th>Email</th>
            <th>Rôle</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.username}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>
                <button className="btn-edit" onClick={() => handleEdit(u)}>Modifier</button>
                <button className="btn-delete" onClick={() => handleDelete(u.id)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ✅ MODAL */}
      {showModal && selectedUser && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Modifier utilisateur</h3>

            <input
              type="text"
              value={selectedUser.username}
              onChange={(e) =>
                setSelectedUser({ ...selectedUser, username: e.target.value })
              }
            />

            <input
              type="email"
              value={selectedUser.email}
              onChange={(e) =>
                setSelectedUser({ ...selectedUser, email: e.target.value })
              }
            />

            <select
              value={selectedUser.role}
              onChange={(e) =>
                setSelectedUser({ ...selectedUser, role: e.target.value })
              }
            >
              <option value="client">Client</option>
              <option value="reception">Receptionniste</option>
              <option value="admin">Admin</option>
            </select>

            <div className="modal-actions">
              <button className="btn-save" onClick={handleSave}>Sauvegarder</button>
              <button className="btn-cancel" onClick={() => setShowModal(false)}>Annuler</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
