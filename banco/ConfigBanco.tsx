import * as SQLite from 'expo-sqlite';
import { user } from '../model/user';

async function openDatabase(): Promise<SQLite.SQLiteDatabase | undefined> {
  try {
    const db = await SQLite.openDatabaseAsync('databasePAM.db');
    console.log("Banco de dados aberto com sucesso/ criado\n");
    return db;
  } catch (error) {
    console.log("Erro ao abrir o banco de dados:", error);
  }
}

async function createTableUsuario(db: SQLite.SQLiteDatabase) : Promise<boolean> {
  try {
    await db.execAsync(`
               PRAGMA journal_mode = WAL;
               CREATE TABLE IF NOT EXISTS TB_USUARIO( ID_US INTEGER PRIMARY KEY AUTOINCREMENT, 
                   NOME_US VARCHAR(100), EMAIL_US VARCHAR(100));
                   `);
    return true
  } catch (error) {
    console.log("Erro ao criar a tabela USUARIO:", error);
    return false
  }

}

async function insertUsuario(db: SQLite.SQLiteDatabase, nome: string, email: string) {
  try {
    await db.runAsync('INSERT INTO TB_USUARIO (NOME_US, EMAIL_US) VALUES (?, ?)', nome, email);
    console.log("Cadastro realizado com sucesso.\n");
  } catch (error) {
    console.log("Erro ao inserir usuario:", error);
  }

}

async function getUsuarios(db: SQLite.SQLiteDatabase): Promise<user[] | void> {
  try {
    const allRows: any[] = await db.getAllAsync('SELECT * FROM TB_USUARIO');

    const users: user[] = allRows.map((row: any) => ({
      id: row.ID_US,
      nome: row.NOME_US,
      email: row.EMAIL_US
    }));

    return users;
  } catch (error) {
    console.log("Erro ao exibir todos os usuários", error);
  }
}


async function deleteUsuario(db: SQLite.SQLiteDatabase, id: number) : Promise<boolean> {
  try {
    await db.runAsync('DELETE FROM TB_USUARIO WHERE ID_US = ?', id);
    console.log("Usuário deletado com sucesso.")
    return true
  } catch (error) {
    console.log("Erro ao deletar usuário:", error);
    return false
  }
}

export { openDatabase, createTableUsuario, insertUsuario, getUsuarios, deleteUsuario }
