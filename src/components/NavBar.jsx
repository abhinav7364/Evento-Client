import React from 'react'
import styles from './NavBar.module.css'
import { Link } from 'react-router-dom'

export default function NavBar() {
  return (
    <div>
      
      <div className={styles.navbar}>

        <div className={styles.nav_logo}>
            LOGO
        </div>

        <Link to='/home' className={styles.home}>
            Home
        </Link>

        <div className={styles.home}>
            Explore
        </div>


      </div>

    </div>
  )
}
