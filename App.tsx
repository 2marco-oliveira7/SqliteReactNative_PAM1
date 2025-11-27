import { StatusBar } from "expo-status-bar";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  openDatabase,
  createTableUsuario,
  insertUsuario,
  getUsuarios,
  deleteUsuario,
} from "./banco/ConfigBanco";
import { useEffect, useState } from "react";
import { SQLiteDatabase } from "expo-sqlite";
import Toast from "react-native-toast-message";
import { user } from "./model/user";

export default function App() {
  const [db, setDb] = useState<SQLiteDatabase>();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [users, setUsers] = useState<user[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<user | null>(null);

  async function initializeDatabase() {
    const database = await openDatabase();
    setDb(database);
    if (database) {
      const resultTable = await createTableUsuario(database);
      if (resultTable) {
        const usuarios = await getUsuarios(database);
        if (usuarios && typeof usuarios !== "string") setUsers(usuarios);
      }
    }
  }

  async function handleInsertUser() {
    if (!db) return;
    if (!name || !email) {
      Toast.show({
        type: "error",
        text1: "Erro",
        text2: "Digite nome e email",
      });
      return;
    }

    await insertUsuario(db, name, email);

    Toast.show({
      type: "success",
      text1: "Sucesso",
      text2: `Usuário ${name} inserido!`,
    });

    const usuarios = await getUsuarios(db);
    if (usuarios) setUsers(usuarios);

    setName("");
    setEmail("");
  }

  async function excluirUsuario(id: number) {
    if (!db || !selectedUser) return;

    await deleteUsuario(db, id);

    Toast.show({
      type: "success",
      text1: "Usuário removido",
    });

    const usuarios = await getUsuarios(db);
    if (usuarios && typeof usuarios !== "string") setUsers(usuarios);

    setModalVisible(false);
    setSelectedUser(null);
  }

  function confirmarExclusao(u: user) {
    setSelectedUser(u);
    setModalVisible(true);
  }

  useEffect(() => {
    initializeDatabase();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <Text style={styles.title}>Gerenciar Usuários</Text>

      {/* Inputs */}
      <TextInput
        placeholder="Nome"
        placeholderTextColor="#999"
        style={styles.input}
        value={name}
        onChangeText={setName}
      />

      <TextInput
        placeholder="Email"
        placeholderTextColor="#999"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
      />

      {/* Botão Inserir */}
      <Pressable style={styles.buttonPrimary} onPress={handleInsertUser}>
        <Text style={styles.buttonText}>Inserir Usuário</Text>
      </Pressable>

      {/* Lista de usuários */}
      {users.length !== 0 ? (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id.toString()}
          style={{ width: "100%", marginTop: 20 }}
          renderItem={({ item }) => (
            <View style={styles.userCard}>
              <View>
                <Text style={styles.userText}>{item.nome}</Text>
                <Text style={styles.emailText}>{item.email}</Text>
              </View>

              <Pressable
                style={styles.deleteButton}
                onPress={() => confirmarExclusao(item)}
              >
                <Text style={styles.deleteText}>Excluir</Text>
              </Pressable>
            </View>
          )}
        />
      ) : (
        <Text style={styles.text}>Nenhum usuário encontrado.</Text>
      )}

      {modalVisible && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Confirmar exclusão</Text>

            <Text style={styles.modalMessage}>
              Tem certeza que deseja excluir{"\n"}
              <Text style={{ fontWeight: "bold", color: "#fff" }}>
                {selectedUser?.nome}
              </Text>
              ?
            </Text>

            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </Pressable>

              <Pressable
                style={[styles.modalButton, styles.deleteButtonModal]}
                onPress={() => selectedUser && excluirUsuario(selectedUser?.id)}
              >
                <Text style={styles.deleteText}>Excluir</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
      <Toast />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d0d0d",
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 20,
  },

  text: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 20,
  },

  title: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 20,
  },

  input: {
    width: "100%",
    backgroundColor: "#1c1c1c",
    padding: 15,
    borderRadius: 12,
    color: "#fff",
    fontSize: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#333",
  },

  buttonPrimary: {
    width: "100%",
    backgroundColor: "#3b82f6",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#3b82f6",
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },

  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },

  userCard: {
    width: "100%",
    backgroundColor: "#1a1a1a",
    padding: 16,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 6,
    borderWidth: 1,
    borderColor: "#262626",
  },

  userText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },

  emailText: {
    color: "#999",
  },

  deleteButton: {
    backgroundColor: "#ef4444",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },

  deleteText: {
    color: "#fff",
    fontWeight: "700",
  },

  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "85%",
    backgroundColor: "#1c1c1c",
    padding: 20,
    borderRadius: 15,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 10,
    borderWidth: 1,
    borderColor: "#333",
  },

  modalTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 10,
    textAlign: "center",
  },

  modalMessage: {
    color: "#bbb",
    fontSize: 17,
    textAlign: "center",
    marginBottom: 25,
  },

  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },

  cancelButton: {
    backgroundColor: "#333",
    marginRight: 10,
  },

  deleteButtonModal: {
    backgroundColor: "#ef4444",
    marginLeft: 10,
  },

  cancelText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
