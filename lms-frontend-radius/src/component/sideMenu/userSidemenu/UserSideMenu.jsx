import { Typography } from '@mui/material'
import React from 'react'
import styled from './UserSideMenu.module.css'

function UserSideMenu() {
  return (
    <>
    <div className={styled.side_main_cointainer}>
        <div className={styled.side_main_Item}>
            <Typography variant='body1'>All Subjects</Typography>
        </div>
        {/* <div className={styled.side_main_Item}>
            <Typography variant='body1'>All Courses</Typography>
        </div><div className={styled.side_main_Item}>
            <Typography variant='body1'>All Courses</Typography>
        </div><div className={styled.side_main_Item}>
            <Typography variant='body1'>All Courses</Typography>
        </div><div className={styled.side_main_Item}>
            <Typography variant='body1'>All Courses</Typography>
        </div><div className={styled.side_main_Item}>
            <Typography variant='body1'>All Courses</Typography>
        </div><div className={styled.side_main_Item}>
            <Typography variant='body1'>All Courses</Typography>
        </div><div className={styled.side_main_Item}>
            <Typography variant='body1'>All Courses</Typography>
        </div> */}
    </div>
    </>
  )
}

export default UserSideMenu