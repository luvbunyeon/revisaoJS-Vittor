//const express = require("express") 
import express from "express" // mms coisa com python e java
import { conexao } from "./db.js"

const app = express()
const PORT = 5000;

app.use(express.json());

//LOCALIZAR
app.get("/db", async (req, res) => {
    const [resultado] = await conexao.query("SELECT 1 AS OK");
    res.json(resultado);
})

app.get("/alunos", async (req, res) => {
    const [resultado] = await conexao.query(`SELECT ID, NOME FROM ALUNOS ORDER BY ID`);
    res.status(200).json(resultado)
})

app.get("/cursos", async (req, res) => {
    const [resultado] = await conexao.query("SELECT ID, NOME_CURSO FROM CURSOS ORDER BY ID");
    res.status(200).json(resultado)
})

app.get("/matriculas", async (req, res) => {
    const [resultado] = await conexao.query(`
        SELECT 
            alunos.nome AS ALUNO,
            cursos.NOME_CURSO AS CURSO
        FROM matriculas
        INNER JOIN alunos ON MATRICULAS.ALUNO_ID = alunos.ID
        INNER JOIN cursos ON matriculas.CURSO_ID = cursos.ID`);
    res.status(200).json(resultado)
})

//PROCURAR
app.get("/alunos/:codigo", async (req,res)=>{
    const parametro = req.params.codigo
    const id = Number(parametro)

    if(!Number.isNaN(id)){
        const [resultado] = await conexao.query(
            `SELECT ID, NOME FROM ALUNOS WHERE ID = ?`,
            [id]
        )

        if(resultado.length === 0){
            return res.status(404).json({
                msg: "Aluno não encontrado"
            })
        }

        return res.status(200).json(resultado[0])
    }

    const [resultado] = await conexao.query(
        `SELECT ID, NOME FROM ALUNOS WHERE NOME = ?`,
        [parametro] 
    )

    if(resultado.length === 0){
        return res.status(404).json({
            msg: "Aluno não encontrado"
        })
    }
    
    return res.status(200).json(resultado[0])
})

app.get("/cursos/:codigo", async (req,res)=>{
    const parametro = req.params.codigo
    const id = Number(parametro)

    if(!Number.isNaN(id)){
        const [resultado] = await conexao.query(
            `SELECT ID, NOME_CURSO FROM CURSOS WHERE ID = ?`,
            [id]
        )

        if(resultado.length === 0){
            return res.status(404).json({
                msg: "Curso não encontrado"
            })
        }

        return res.status(200).json(resultado[0])
    }

    const [resultado] = await conexao.query(
        `SELECT ID, NOME_CURSO FROM CURSOS WHERE NOME_CURSO = ?`,
        [parametro] 
    )

    if(resultado.length === 0){
        return res.status(404).json({
            msg: "Curso não encontrado"
        })
    }
    
    return res.status(200).json(resultado[0])
})

app.get("/matriculas/:codigo", async (req,res)=>{
    const parametro = req.params.codigo
    const id = Number(parametro)

    if(!Number.isNaN(id)){
        const [resultado] = await conexao.query(
            `SELECT
                matriculas.ID AS id,
                alunos.nome AS ALUNO,
                cursos.NOME_CURSO AS CURSO
            FROM matriculas
            INNER JOIN alunos ON matriculas.ALUNO_ID = alunos.ID
            INNER JOIN cursos ON matriculas.CURSO_ID = cursos.ID
            WHERE matriculas.ID = ?`,
            [id]
        )

        if(resultado.length === 0){
            return res.status(404).json({
                msg: "Matricula não encontrada"
            })
        }

        return res.status(200).json(resultado[0])
    }

    const [resultado] = await conexao.query(
        `SELECT
                matriculas.ID AS id,
                alunos.nome AS ALUNO,
                cursos.NOME_CURSO AS CURSO
            FROM matriculas
            INNER JOIN alunos ON matriculas.ALUNO_ID = alunos.ID
            INNER JOIN cursos ON matriculas.CURSO_ID = cursos.ID
            WHERE matriculas.ID = ?`,
        [parametro] 
    )

    if(resultado.length === 0){
        return res.status(404).json({
            msg: "Matricula não encontrada"
        })
    }
    
    return res.status(200).json(resultado[0])
})

//cadastrar
app.post("/alunos", async (req, res) => {
    const { nome } = req.body

    if (!nome) {
        return res.status(400).json({ msg: "Por gentileza digite o nome" })
    }

    const [resultado] = await conexao.query(
        `INSERT INTO ALUNOS (NOME) VALUES (?)`,
        [nome]
    )

    res.status(200).json({
        msg: "Aluno cadastrado com sucesso!",
        id: resultado.insertId
    })
})

app.post("/cursos", async (req, res) => {
    const { nome } = req.body

    if (!nome) {
        return res.status(400).json({ msg: "Por gentileza digite o nome do curso" })
    }

    const [resultado] = await conexao.query(
        `INSERT INTO CURSOS (NOME_CURSO) VALUES (?)`,
        [nome]
    )

    res.status(201).json({
        msg: "Curso adicionado com sucesso!",
        id: resultado.insertId
    })
})

app.post("/matriculas", async (req, res) => {
    const { aluno_id, curso_id } = req.body

    if (!aluno_id || !curso_id) {
        return res.status(400).json({ msg: "Por gentileza preencha aluno_id e curso_id" })
    }

    const [resultado] = await conexao.query(
        `INSERT INTO MATRICULAS (ALUNO_ID, CURSO_ID) VALUES (?, ?)`,
        [aluno_id, curso_id]
    )

    res.status(201).json({
        msg: "Matrícula criada com sucesso!",
        id: resultado.insertId
    })
})

//alterar
app.put("/alunos/:codigo", async (req, res) => {
    const idParametro = Number(req.params.codigo)
    console.log("parametro:", req.params)

    const { nome } = req.body

    if (Number.isNaN(idParametro)) {
        return res.status(400).json({ msg: "ID inválido" })
    }

    if (!nome) {
        return res.status(400).json({ msg: "Por gentileza preencher o nome" })
    }

    const [resultado] = await conexao.query(
        `UPDATE ALUNOS SET NOME = ? WHERE ID = ?`,
        [nome, idParametro]
    )

    if (resultado.affectedRows === 0) {
        return res.status(404).json({ msg: "Aluno não encontrado" })
    }

    res.status(200).json({ msg: "Alteração feita com sucesso!" })
})

app.put("/cursos/:codigo", async (req, res) => {
    const idParametro = Number(req.params.codigo)
    console.log("parametro:", req.params)

    const { nome } = req.body

    if (Number.isNaN(idParametro)) {
        return res.status(400).json({ msg:"ID inválido" })
    }

    if (!nome) {
        return res.status(400).json({ msg:"Por gentileza preencher o curso" })
    }

    const [resultado] = await conexao.query(
        `UPDATE CURSOS SET NOME_CURSO = ? WHERE ID = ?`,
        [nome, idParametro]
    )

    if (resultado.affectedRows === 0) {
        return res.status(404).json({ msg:"Curso não encontrado" })
    }

    res.status(200).json({ msg: "Alteração feita com sucesso!" })
})

app.put("/matriculas/:codigo", async (req, res) => {
    const idParametro = Number(req.params.codigo)
    console.log("parametro:", req.params)

    const { aluno_id, curso_id } = req.body

    if (Number.isNaN(idParametro)) {
        return res.status(400).json({ msg:"ID inválido" })
    }

    if (!aluno_id || !curso_id) {
        return res.status(400).json({ msg:"Por gentileza preencher aluno_id e curso_id" })
    }

    const [resultado] = await conexao.query(
        `UPDATE MATRICULAS SET ALUNO_ID = ?, CURSO_ID = ? WHERE ID = ?`,
        [aluno_id, curso_id, idParametro]
    )

    if (resultado.affectedRows === 0) {
        return res.status(404).json({ msg:"Matrícula não encontrada" })
    }

    res.status(200).json({ msg: "Alteração feita com sucesso!" })
})

//deletar
app.delete("/alunos/:codigo", async (req, res) => {
    const idParametro = Number(req.params.codigo)

    if (Number.isNaN(idParametro)) {
        return res.status(400).json({ msg: "Gentileza digitar o ID!" })
    }

    const [resultado] = await conexao.query(
        `DELETE FROM ALUNOS WHERE ID = ?`,
        [idParametro]
    )

    console.log(resultado);

    if (resultado.affectedRows === 0) {
        return res.status(404).json({ msg: "Aluno não encontrado" })
    }

    res.status(200).json({ msg: "Aluno removido com sucesso" })
})

app.delete("/cursos/:codigo", async (req, res) => {
    const idParametro = Number(req.params.codigo)

    if (Number.isNaN(idParametro)) {
        return res.status(400).json({ msg: "Gentileza digitar o ID do curso!" })
    }

    const [resultado] = await conexao.query(
        `DELETE FROM CURSOS WHERE ID = ?`,
        [idParametro]
    )

    console.log(resultado);

    if (resultado.affectedRows === 0) {
        return res.status(404).json({ msg: "Curso não encontrado" })
    }

    res.status(200).json({ msg: "Curso removido com sucesso" })
})

app.delete("/matriculas/:codigo", async (req, res) => {
    const idParametro = Number(req.params.codigo)

    if (Number.isNaN(idParametro)) {
        return res.status(400).json({ msg: "Gentileza digitar o ID da matrícula!" })
    }

    const [resultado] = await conexao.query(
        `DELETE FROM MATRICULAS WHERE ID = ?`,
        [idParametro]
    )

    console.log(resultado);

    if (resultado.affectedRows === 0) {
        return res.status(404).json({ msg: "Matrícula não encontrada" })
    }

    res.status(200).json({ msg: "Matrícula removida com sucesso" })
})

app.listen(PORT, () => {  // http://localhost:5000
    console.log(`Servidor rodando . . .`)
})