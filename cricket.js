const express = require('express')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')
const app = express()
app.use(express.json())
let db = null
let dbPath = path.join(__dirname, 'cricketTeam.db')
const initialiseDBAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000)
  } catch (e) {
    console.log(`DB Error: ${e.message}`)
  }
}
initialiseDBAndServer()
const convertDbObjectToResponseObject = dbObject => {
  return {
    playerId: dbObject.player_id,
    playerName: dbObject.player_name,
    jerseyNumber: dbObject.jersey_number,
    role: dbObject.role,
  }
}

//get players query
app.get('/players/', async (request, response) => {
  let getQuery = `SELECT
   * 
   FROM 
   cricket_team;`
  const getResult = await db.all(getQuery)
  response.send(
    getResult.map(player => convertDbObjectToResponseObject(player)),
  )
})

//post player details query
app.post('/players/', async (request, response) => {
  let postDetails = request.body
  let {playerName, jerseyNumber, role} = postDetails
  const addDetailsQuery = `INSERT INTO cricket_team (player_name, jersey_number, role) VALUES ('${playerName}',${jerseyNumber},'${role}');`
  let postResult = await db.run(addDetailsQuery)
  response.send('Player Added to Team')
})

//get details query
app.get('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const getDetailsQuery = `SELECT * FROM cricket_team WHERE player_id=${playerId};`
  const getResult = await db.get(getDetailsQuery)
  response.send(convertDbObjectToResponseObject(getResult))
})

//update details query
app.put('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  let putDetails = request.body
  let {playerName, jerseyNumber, role} = putDetails
  const updateQuery = `UPDATE cricket_team 
  SET player_name='${playerName}',
  jersey_number=${jerseyNumber},
  role='${role}'
  WHERE player_id=${playerId};`
  await db.run(updateQuery)
  response.send('Player Details Updated')
})

//delete details query
app.delete('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const deleteQuery = `DELETE FROM cricket_team WHERE player_id=${playerId};`
  await db.run(deleteQuery)
  response.send('Player Removed')
})

module.exports = app
