import React from 'react'
import styles from './NavBar.module.css'
import { Link } from 'react-router-dom'

export default function NavBar() {
  return (
    <div>
      
      <div className={styles.navbar}>

        <Link to='/' className={styles.nav_logo}>
            LOGO
        </Link>

        <Link to='/' className={styles.home}>
            Home
        </Link>

        <Link to='/explore' className={styles.home}>
            Explore
        </Link>

        <Link to='/register-college' className={styles.home}>
            Register College
        </Link>

        <Link to='/register' className={styles.home}>
            Register
        </Link>

        <Link to='/login' className={styles.home}>
            Login
        </Link>

      </div>

    </div>
  )
}
