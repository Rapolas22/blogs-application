export interface signUpProps {
  email: string
  password: string
  name: string
}

export interface loginProps {
  email: string
  password: string
}

export interface authProps {
  userId: number
  role: "ADMIN" | "USER"
}
