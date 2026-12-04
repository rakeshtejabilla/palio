import React from 'react'
import UserSideMenu from '../../../component/sideMenu/userSidemenu/UserSideMenu'
import styled from './CoursePage.module.css'
import HeaderComponent from '../../../component/header/HeaderComponent'
import { Grid2, Stack, Typography } from '@mui/material'
import CardComponent from '../../../component/cards/CardComponent'
import { useNavigate } from 'react-router-dom'

function CourcesPage() {
    const navigate = useNavigate()
    return (
        <div className={styled.cousepage_main_container}>
            <HeaderComponent  hideTabs={false}/>
            <div className={styled.cousepage_container}>
                <div className={styled.course_container} style={{width: { xs: '100%', sm: '100%',md: '75%', lg: '75%', xl: '75%' }}}>
                    {/* <UserSideMenu /> */} 
                    <div className={styled.course_view_div}>
                        <Stack direction={"column"} gap={4}>
                            <Stack direction="row" justifyContent="space-between" alignItems={"center"}>
                                <Typography variant='h4'>All Subjects</Typography>
                                <Typography variant='h6' sx={{ color: "blue" }}> See All</Typography>
                            </Stack>
                            <Grid2 container spacing={2}>
                                <Grid2 size={3}>
                                    <CardComponent 
                                    title="AI course"
                                    description="  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat."
                                    handelDetails={()=>{navigate("/user/course")}}
                                    />
                                </Grid2>
                                <Grid2 size={3}>
                                <CardComponent 
                                    title="AI course"
                                    description="  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat."
                                    handelDetails={()=>{navigate("/user/course")}}
                                    />
                                </Grid2>
                                <Grid2 size={3}>
                                <CardComponent 
                                    title="AI course"
                                    description="  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat."
                                    handelDetails={()=>{navigate("/user/course")}}
                                    />
                                </Grid2>
                                <Grid2 size={3}>
                                <CardComponent 
                                    title="AI course"
                                    description="  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat."
                                    handelDetails={()=>{navigate("/user/course")}}
                                    />
                                </Grid2>

                            </Grid2>
                        </Stack>
                    </div>
                </div>
            </div>
            
        </div>
    )
}

export default CourcesPage