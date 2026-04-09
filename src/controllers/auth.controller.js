import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { prisma } from '../lib/prisma.js'

export async function register(req, res) {
  const { name, email, password } = req.body

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ message: 'name é obrigatório e deve ter pelo menos 2 caracteres' })
  }

  if (!email || typeof email !== 'string') {
    return res.status(400).json({ message: 'email é obrigatório' })
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ message: 'password é obrigatório e deve ter pelo menos 6 caracteres' })
  }

  const existing = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() }
  })

  if (existing) {
    return res.status(400).json({ message: 'E-mail já cadastrado' })
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword
    }
  })

  return res.status(201).json({
    message: 'Usuário criado com sucesso',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    }
  })
}

export async function login(req, res) {
  const { email, password } = req.body

  if (!email || typeof email !== 'string') {
    return res.status(400).json({ message: 'email é obrigatório' })
  }

  if (!password || typeof password !== 'string') {
    return res.status(400).json({ message: 'password é obrigatório' })
  }

  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() }
  })

  if (!user) {
    return res.status(401).json({ message: 'Credenciais inválidas' })
  }

  const match = await bcrypt.compare(password, user.password)

  if (!match) {
    return res.status(401).json({ message: 'Credenciais inválidas' })
  }

  const token = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )

  return res.status(200).json({
    message: 'Login realizado com sucesso',
    token
  })
}