// // {
// //   selectedSubTopicBtn && (
// //     <Box>
// //       {/* <Box paddingBottom="10px" display="flex" alignItems="center">
// //               <Button
// //                 onClick={() => handleSubTopicBack()}
// //                 variant="outlined"
// //                 sx={{ borderRadius: "10px", border: "2px solid" }}
// //               >
// //                 <Typography
// //                   component="div"
// //                   sx={{
// //                     textTransform: "none",
// //                     display: "flex",
// //                     alignItems: "center",
// //                   }}
// //                   fontSize="18px"
// //                 >
// //                   <ArrowBackIcon fontSize="small" sx={{ marginRight: "5px" }} />{" "}
// //                   Back
// //                 </Typography>
// //               </Button>
// //               <Typography textAlign="center">SubTopics</Typography>
// //             </Box> */}
// //       <Box paddingBottom="10px" display="flex" alignItems="center">
// //         <Button
// //           style={{
// //             display: "flex",
// //             justifyContent: "flex-start",
// //             paddingRight: "0px",
// //             minWidth: "unset",
// //             width: "40px",
// //           }}
// //           onClick={() => handleSubTopicBack()}
// //           // variant="contained"
// //           sx={{ borderRadius: "5px", paddingLeft: "0px" }}
// //         >
// //           <Typography
// //             component="div"
// //             sx={{
// //               textTransform: "none",
// //               display: "flex",
// //               alignItems: "center",
// //             }}
// //             fontSize="18px"
// //             // color="primary"
// //           >
// //             {/* {" "} */}
// //             {/* Back */}
// //           </Typography>
// //           <ArrowCircleLeftIcon
// //             fontSize="large"
// //             sx={{ padding: "0px" }}
// //             // sx={{ marginRight: "5px" }}
// //           />
// //         </Button>
// //         <Typography variant="h5" fontWeight="500" textTransform="capitalize">
// //           {selectedClsName || "Class"} - {selectedSubName || "Subject"} -{" "}
// //           {selectedTopicName || "Topic"} - SubTopics{" "}
// //           {subTopicsCount ? `- ${subTopicsCount}` : ""}
// //         </Typography>
// //       </Box>
// //       <Grid2
// //         container
// //         spacing={3}
// //         style={{
// //           display: "flex",
// //           alignItems: "center",
// //           // padding: "10px",
// //         }}
// //       >
// //         {subTopicsToRender.length > 0 ? (
// //           subTopicsToRender.map(({ cls, subject, topic, subTopic }) => (
// //             <Grid2
// //               key={`${cls.id}-${subject.id}-${topic.id}-${subTopic.id}`}
// //               size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
// //               sx={{
// //                 // border: "1px solid",
// //                 // borderColor: theme.palette.primary.main,
// //                 boxShadow: 3,
// //                 backgroundColor: "#fff",
// //                 display: "flex",
// //                 flexDirection: "column",
// //                 padding: "10px",
// //                 borderRadius: "12px",
// //                 gap: "20px",
// //                 width: {
// //                   xs: "430px",
// //                   sm: "550px",
// //                   md: "230px",
// //                 },
// //                 flexShrink: 0,
// //               }}
// //             >
// //               {subject.id === "math" ? (
// //                 <Box>
// //                   <img
// //                     src={maths}
// //                     alt="img"
// //                     className={styled.course_image}
// //                     style={{ borderRadius: "10px" }}
// //                   />
// //                 </Box>
// //               ) : subject.id === "science" ? (
// //                 <Box>
// //                   <img
// //                     src={science}
// //                     alt="img"
// //                     className={styled.course_image}
// //                     style={{ borderRadius: "10px" }}
// //                   />
// //                 </Box>
// //               ) : subject.id === "chemistry" ? (
// //                 <Box>
// //                   <img
// //                     src={chemistry}
// //                     alt="img"
// //                     className={styled.course_image}
// //                     style={{ borderRadius: "10px" }}
// //                   />
// //                 </Box>
// //               ) : (
// //                 <Box
// //                   sx={{
// //                     background: "#f5f5f5",
// //                     display: "flex",
// //                     justifyContent: "center",
// //                     alignItems: "center",
// //                     width: {
// //                       xs: "400px",
// //                       md: "210px",
// //                     },
// //                     height: {
// //                       xs: "400px",
// //                       md: "200px",
// //                     },
// //                     borderRadius: "20px",
// //                   }}
// //                 >
// //                   <Box textAlign="center">
// //                     <Typography
// //                       variant="body1"
// //                       color="textDisabled"
// //                       sx={{ textAlign: "center" }}
// //                     >
// //                       No Image
// //                     </Typography>
// //                   </Box>
// //                 </Box>
// //               )}

// //               <Stack direction="column">
// //                 <Box
// //                   display="flex"
// //                   alignItems="start"
// //                   justifyContent="space-between"
// //                 >
// //                   <Typography
// //                     // color="primary"
// //                     fontSize="14px"
// //                     sx={{
// //                       fontWeight: "600",
// //                       lineHeight: "1.5",
// //                       WebkitLineClamp: 1,
// //                       WebkitBoxOrient: "vertical",
// //                       maxHeight: "2.5em",
// //                       minHeight: "2.5em",
// //                     }}
// //                   >
// //                     {`${cls.name} - ${subject.name} - ${topic.name} - ${subTopic.name}`}
// //                   </Typography>
// //                 </Box>
// //               </Stack>

// //               <Box
// //                 display="flex"
// //                 width="100%"
// //                 justifyContent="space-between"
// //                 alignItems="center"
// //               >
// //                 <Box display="flex" paddingLeft="10px">
// //                   {!data?.is_published ? (
// //                     <TaskAltOutlinedIcon
// //                       color="success"
// //                       sx={{ fontSize: "21px", marginRight: "10px" }}
// //                     />
// //                   ) : (
// //                     <UnpublishedIcon
// //                       color="error"
// //                       sx={{ fontSize: "21px", marginRight: "10px" }}
// //                     />
// //                   )}
// //                 </Box>
// //                 <Box display="flex" alignItems="center">
// //                   <Button
// //                     onClick={() =>
// //                       handleOpenPalioSubTopics(
// //                         cls.id,
// //                         subject.id,
// //                         topic.id,
// //                         subTopic.id,
// //                         cls.name,
// //                         subject.name,
// //                         topic.name,
// //                         subTopic.name,
// //                         subTopic.deepSubTopics.length
// //                       )
// //                     }
// //                   >
// //                     <Typography
// //                       textTransform="none"
// //                       fontWeight="600"
// //                       fontSize="14px"
// //                     >
// //                       Open
// //                     </Typography>
// //                   </Button>
// //                   <Box display="flex">
// //                     <PopupState variant="popover" popupId="demo-popup-popover">
// //                       {(popupState) => (
// //                         <div>
// //                           <Button
// //                             sx={{
// //                               minWidth: "40px",
// //                               padding: "0px",
// //                             }}
// //                             {...bindTrigger(popupState)}
// //                           >
// //                             <MoreVertIcon color="primary" />
// //                           </Button>
// //                           <Popover
// //                             {...bindPopover(popupState)}
// //                             anchorOrigin={{
// //                               vertical: "center",
// //                               horizontal: "right",
// //                             }}
// //                             transformOrigin={{
// //                               vertical: "top",
// //                               horizontal: "left",
// //                             }}
// //                           >
// //                             <Box
// //                               display="flex"
// //                               flexDirection="column"
// //                               paddingX={1}
// //                               paddingY={1}
// //                               justifyContent="space-around"
// //                             >
// //                               <Button
// //                                 // disabled={data.is_published === true}
// //                                 sx={{
// //                                   width: "100%",
// //                                   display: "flex",
// //                                   justifyContent: "flex-start",
// //                                 }}
// //                                 // onClick={() =>
// //                                 //   handlePublish(data, popupState)
// //                                 // }
// //                               >
// //                                 <Typography
// //                                   textTransform="none"
// //                                   fontWeight="600"
// //                                 >
// //                                   Assign
// //                                 </Typography>
// //                               </Button>
// //                               <Divider />
// //                               <Button
// //                                 disabled={data.is_published === false}
// //                                 sx={{
// //                                   width: "100%",
// //                                   display: "flex",
// //                                   justifyContent: "flex-start",
// //                                 }}
// //                                 onClick={() =>
// //                                   handleUnpublish(data, popupState)
// //                                 }
// //                               >
// //                                 <Typography
// //                                   textTransform="none"
// //                                   fontWeight="600"
// //                                 >
// //                                   Unassign
// //                                 </Typography>
// //                               </Button>
// //                             </Box>
// //                           </Popover>
// //                         </div>
// //                       )}
// //                     </PopupState>
// //                   </Box>
// //                 </Box>
// //               </Box>
// //             </Grid2>
// //           ))
// //         ) : (
// //           <Box width="100%" textAlign="center" mt={5}>
// //             <Typography variant="h6" color="text.secondary">
// //               No subtopics to show
// //             </Typography>
// //           </Box>
// //         )}
// //       </Grid2>
// //     </Box>
// //   );
// // }
// // {
// //   false && (
// //     <Box>
// //       <Box paddingBottom="10px" display="flex" alignItems="center">
// //         <Button
// //           style={{
// //             display: "flex",
// //             justifyContent: "flex-start",
// //             paddingRight: "0px",
// //             minWidth: "unset",
// //             width: "40px",
// //           }}
// //           onClick={() => handleDeepSubTopicBack()}
// //           // variant="contained"
// //           sx={{ borderRadius: "5px", paddingLeft: "0px" }}
// //         >
// //           <Typography
// //             component="div"
// //             sx={{
// //               textTransform: "none",
// //               display: "flex",
// //               alignItems: "center",
// //             }}
// //             fontSize="18px"
// //             // color="primary"
// //           >
// //             {/* {" "} */}
// //             {/* Back */}
// //           </Typography>
// //           <ArrowCircleLeftIcon
// //             fontSize="large"
// //             sx={{ padding: "0px" }}
// //             // sx={{ marginRight: "5px" }}
// //           />
// //         </Button>
// //         <Typography variant="h5" fontWeight="500" textTransform="capitalize">
// //           {selectedClsName || "Class"} - {selectedSubName || "Subject"} -{" "}
// //           {selectedTopicName || "Topic"} - SubTopics{" "}
// //           {subTopicsCount ? `- ${subTopicsCount}` : ""}
// //         </Typography>
// //       </Box>
// //       <Grid2
// //         container
// //         spacing={3}
// //         style={{
// //           display: "flex",
// //           alignItems: "center",
// //           padding: "10px",
// //         }}
// //       >
// //         {deepSubTopicsToRender.length > 0 ? (
// //           deepSubTopicsToRender.map(
// //             ({ cls, subject, topic, subTopic, deepSubTopic }) => (
// //               <Grid2
// //                 key={`${cls.id}-${subject.id}-${topic.id}-${subTopic.id}-${deepSubTopic.id}`}
// //                 size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
// //                 sx={{
// //                   border: "1px solid",
// //                   borderColor: theme.palette.primary.main,
// //                   display: "flex",
// //                   flexDirection: "column",
// //                   padding: "10px",
// //                   borderRadius: "30px",
// //                   gap: "20px",
// //                   width: {
// //                     xs: "430px",
// //                     sm: "550px",
// //                     md: "230px",
// //                   },
// //                   flexShrink: 0,
// //                 }}
// //               >
// //                 {subject.id === "math" ? (
// //                   <Box>
// //                     <img
// //                       src={maths}
// //                       alt="img"
// //                       className={styled.course_image}
// //                       style={{ borderRadius: "20px" }}
// //                     />
// //                   </Box>
// //                 ) : subject.id === "science" ? (
// //                   <Box>
// //                     <img
// //                       src={science}
// //                       alt="img"
// //                       className={styled.course_image}
// //                       style={{ borderRadius: "20px" }}
// //                     />
// //                   </Box>
// //                 ) : subject.id === "chemistry" ? (
// //                   <Box>
// //                     <img
// //                       src={chemistry}
// //                       alt="img"
// //                       className={styled.course_image}
// //                       style={{ borderRadius: "20px" }}
// //                     />
// //                   </Box>
// //                 ) : (
// //                   <Box
// //                     sx={{
// //                       background: "#f5f5f5",
// //                       display: "flex",
// //                       justifyContent: "center",
// //                       alignItems: "center",
// //                       width: {
// //                         xs: "400px",
// //                         md: "210px",
// //                       },
// //                       height: {
// //                         xs: "400px",
// //                         md: "200px",
// //                       },
// //                       borderRadius: "20px",
// //                     }}
// //                   >
// //                     <Box textAlign="center">
// //                       <Typography
// //                         variant="body1"
// //                         color="textDisabled"
// //                         sx={{ textAlign: "center" }}
// //                       >
// //                         No Image
// //                       </Typography>
// //                     </Box>
// //                   </Box>
// //                 )}

// //                 <Stack direction="column">
// //                   <Box
// //                     paddingBottom="15px"
// //                     //   display="flex"
// //                     //   alignItems="start"
// //                     //   justifyContent="space-between"
// //                   >
// //                     <Typography
// //                       color="primary"
// //                       fontSize="14px"
// //                       sx={{
// //                         fontWeight: "600",
// //                         lineHeight: "1.5",
// //                         WebkitLineClamp: 1,
// //                         WebkitBoxOrient: "vertical",
// //                         maxHeight: "2.5em",
// //                         minHeight: "2.5em",
// //                       }}
// //                     >
// //                       {`${cls.name} - ${subject.name} - ${topic.name} - ${subTopic.name} - ${deepSubTopic.name}`}
// //                     </Typography>
// //                   </Box>
// //                 </Stack>

// //                 <Box
// //                   display="flex"
// //                   width="100%"
// //                   justifyContent="space-between"
// //                   alignItems="center"
// //                 >
// //                   <Box display="flex" paddingLeft="10px">
// //                     {!data?.is_published ? (
// //                       <TaskAltOutlinedIcon
// //                         color="primary"
// //                         sx={{ fontSize: "21px", marginRight: "10px" }}
// //                       />
// //                     ) : (
// //                       <UnpublishedIcon
// //                         color="primary"
// //                         sx={{ fontSize: "21px", marginRight: "10px" }}
// //                       />
// //                     )}
// //                   </Box>
// //                   <Box display="flex" alignItems="center">
// //                     {/* <Button
// //                           onClick={() =>
// //                             handleOpenPalioSubject(
// //                               cls.id,
// //                               subject.id,
// //                               topic.id,
// //                               subTopic.id
// //                             )
// //                           }
// //                         >
// //                           <Typography
// //                             textTransform="none"
// //                             fontWeight="600"
// //                             fontSize="14px"
// //                           >
// //                             Enable
// //                           </Typography>
// //                         </Button> */}
// //                     <Box display="flex">
// //                       <PopupState
// //                         variant="popover"
// //                         popupId="demo-popup-popover"
// //                       >
// //                         {(popupState) => (
// //                           <div>
// //                             <Button
// //                               sx={{
// //                                 minWidth: "40px",
// //                                 padding: "0px",
// //                               }}
// //                               {...bindTrigger(popupState)}
// //                             >
// //                               <MoreVertIcon color="primary" />
// //                             </Button>
// //                             <Popover
// //                               {...bindPopover(popupState)}
// //                               anchorOrigin={{
// //                                 vertical: "center",
// //                                 horizontal: "right",
// //                               }}
// //                               transformOrigin={{
// //                                 vertical: "top",
// //                                 horizontal: "left",
// //                               }}
// //                             >
// //                               <Box
// //                                 display="flex"
// //                                 flexDirection="column"
// //                                 paddingX={1}
// //                                 paddingY={1}
// //                                 justifyContent="space-around"
// //                               >
// //                                 <Button
// //                                   // disabled={data.is_published === true}
// //                                   sx={{
// //                                     width: "100%",
// //                                     display: "flex",
// //                                     justifyContent: "flex-start",
// //                                   }}
// //                                   // onClick={() =>
// //                                   //   handlePublish(data, popupState)
// //                                   // }
// //                                 >
// //                                   <Typography
// //                                     textTransform="none"
// //                                     fontWeight="600"
// //                                   >
// //                                     Assign
// //                                   </Typography>
// //                                 </Button>
// //                                 <Divider />
// //                                 <Button
// //                                   disabled={data.is_published === false}
// //                                   sx={{
// //                                     width: "100%",
// //                                     display: "flex",
// //                                     justifyContent: "flex-start",
// //                                   }}
// //                                   onClick={() =>
// //                                     handleUnpublish(data, popupState)
// //                                   }
// //                                 >
// //                                   <Typography
// //                                     textTransform="none"
// //                                     fontWeight="600"
// //                                   >
// //                                     Unassign
// //                                   </Typography>
// //                                 </Button>
// //                               </Box>
// //                             </Popover>
// //                           </div>
// //                         )}
// //                       </PopupState>
// //                     </Box>
// //                   </Box>
// //                 </Box>
// //               </Grid2>
// //             )
// //           )
// //         ) : (
// //           <Box width="100%" textAlign="center" mt={5}>
// //             <Typography variant="h6" color="text.secondary">
// //               No subtopics to show
// //             </Typography>
// //           </Box>
// //         )}
// //       </Grid2>
// //     </Box>
// //   );
// // }
// // {
// //   /* <Box display="flex" gap={2} flexWrap="wrap">
// //             <Button
// //               variant="outlined"
// //               sx={{
// //                 borderRadius: "8px",
// //                 textTransform: "none",
// //                 display: "flex",
// //                 flexDirection: "column",
// //                 alignItems: "flex-start",
// //                 color: "#000",
// //                 padding: "10px 20px",
// //                 width: "260px",
// //                 gap: "5px",
// //               }}
// //             >
// //               <Box display="flex" gap={1}>
// //                 <PeopleOutlineOutlined color="primary" />
// //                 <Typography fontSize="16px" fontWeight="400">
// //                   Grade 9 Mathematics
// //                 </Typography>
// //               </Box>
// //               <Box>
// //                 <Typography
// //                   fontSize="14px"
// //                   fontWeight="400"
// //                   color="rgb(82 82 82)"
// //                 >
// //                   Teacher ID: 0
// //                 </Typography>
// //               </Box>
// //             </Button>
// //             <Button
// //               variant="outlined"
// //               sx={{
// //                 borderRadius: "8px",
// //                 textTransform: "none",
// //                 display: "flex",
// //                 flexDirection: "column",
// //                 alignItems: "flex-start",
// //                 color: "#000",
// //                 padding: "10px 20px",
// //                 gap: "5px",
// //                 width: "260px",
// //               }}
// //             >
// //               <Box display="flex" gap={1}>
// //                 <PeopleOutlineOutlined color="primary" />
// //                 <Typography fontSize="16px" fontWeight="400">
// //                   Grade 10 Mathematics
// //                 </Typography>
// //               </Box>
// //               <Box>
// //                 <Typography
// //                   fontSize="14px"
// //                   fontWeight="400"
// //                   color="rgb(82 82 82)"
// //                 >
// //                   Teacher ID: 0
// //                 </Typography>
// //               </Box>
// //             </Button>
// //             <Button
// //               variant="outlined"
// //               sx={{
// //                 borderRadius: "8px",
// //                 textTransform: "none",
// //                 display: "flex",
// //                 flexDirection: "column",
// //                 alignItems: "flex-start",
// //                 color: "#000",
// //                 padding: "10px 20px",
// //                 gap: "5px",
// //                 width: "260px",
// //               }}
// //             >
// //               <Box display="flex" gap={1}>
// //                 <PeopleOutlineOutlined color="primary" />
// //                 <Typography fontSize="16px" fontWeight="400">
// //                   Grade 10 Science
// //                 </Typography>
// //               </Box>
// //               <Box>
// //                 <Typography
// //                   fontSize="14px"
// //                   fontWeight="400"
// //                   color="rgb(82 82 82)"
// //                 >
// //                   Teacher ID: 0
// //                 </Typography>
// //               </Box>
// //             </Button>
// //             <Button
// //               variant="outlined"
// //               sx={{
// //                 borderRadius: "8px",
// //                 textTransform: "none",
// //                 display: "flex",
// //                 flexDirection: "column",
// //                 alignItems: "flex-start",
// //                 color: "#000",
// //                 padding: "10px 20px",
// //                 gap: "5px",
// //                 width: "260px",
// //               }}
// //             >
// //               <Box display="flex" gap={1}>
// //                 <PeopleOutlineOutlined color="primary" />
// //                 <Typography fontSize="16px" fontWeight="400">
// //                   Grade 10 Science
// //                 </Typography>
// //               </Box>
// //               <Box>
// //                 <Typography
// //                   fontSize="14px"
// //                   fontWeight="400"
// //                   color="rgb(82 82 82)"
// //                 >
// //                   Teacher ID: 0
// //                 </Typography>
// //               </Box>
// //             </Button>
// //           </Box> */
// // }

// // {
// //   !selectedSubBtn && !selectedSubTopicBtn && (
// //     <Box>
// //       <Box paddingBottom="10px" display="flex" alignItems="center">
// //         <Button
// //           style={{
// //             display: "flex",
// //             justifyContent: "flex-start",
// //             paddingRight: "0px",
// //             minWidth: "unset",
// //             width: "40px",
// //           }}
// //           onClick={() => handleTopicBack()}
// //           // variant="contained"
// //           sx={{ borderRadius: "5px", paddingLeft: "0px" }}
// //         >
// //           <Typography
// //             component="div"
// //             sx={{
// //               textTransform: "none",
// //               display: "flex",
// //               alignItems: "center",
// //             }}
// //             fontSize="18px"
// //             // color="primary"
// //           >
// //             {/* {" "} */}
// //             {/* Back */}
// //           </Typography>
// //           <ArrowCircleLeftIcon
// //             fontSize="large"
// //             sx={{ padding: "0px" }}
// //             // sx={{ marginRight: "5px" }}
// //           />
// //         </Button>
// //         <Typography variant="h5" fontWeight="500" textTransform="capitalize">
// //           {selectedClsName || "Class"} - {selectedSubName || "Subject"} - Topics{" "}
// //           {topicsCount ? `- ${topicsCount}` : ""}
// //         </Typography>
// //       </Box>
// //       <Grid2
// //         container
// //         spacing={3}
// //         style={{
// //           display: "flex",
// //           alignItems: "center",
// //           // padding: "10px",
// //         }}
// //       >
// //         {topicsToRender.length > 0 ? (
// //           topicsToRender.map(({ cls, subject, topic }) => (
// //             <Grid2
// //               key={`${cls.id}-${subject.id}-${topic.id}`}
// //               size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
// //               sx={{
// //                 // border: "1px solid",
// //                 // borderColor: theme.palette.primary.main,
// //                 display: "flex",
// //                 flexDirection: "column",
// //                 boxShadow: 3,
// //                 backgroundColor: "#fff",
// //                 padding: "10px",
// //                 borderRadius: "12px",
// //                 gap: "10px",
// //                 width: {
// //                   xs: "430px",
// //                   sm: "550px",
// //                   md: "230px",
// //                 },
// //                 flexShrink: 0,
// //               }}
// //             >
// //               {subject.id === "math" ? (
// //                 <Box>
// //                   <img
// //                     src={maths}
// //                     alt="img"
// //                     className={styled.course_image}
// //                     style={{ borderRadius: "10px" }}
// //                   />
// //                 </Box>
// //               ) : subject.id === "science" ? (
// //                 <Box>
// //                   <img
// //                     src={science}
// //                     alt="img"
// //                     className={styled.course_image}
// //                     style={{ borderRadius: "10px" }}
// //                   />
// //                 </Box>
// //               ) : subject.id === "chemistry" ? (
// //                 <Box>
// //                   <img
// //                     src={chemistry}
// //                     alt="img"
// //                     className={styled.course_image}
// //                     style={{ borderRadius: "10px" }}
// //                   />
// //                 </Box>
// //               ) : (
// //                 <Box
// //                   sx={{
// //                     background: "#f5f5f5",
// //                     display: "flex",
// //                     justifyContent: "center",
// //                     alignItems: "center",
// //                     width: {
// //                       xs: "400px",
// //                       md: "210px",
// //                     },
// //                     height: {
// //                       xs: "400px",
// //                       md: "200px",
// //                     },
// //                     borderRadius: "20px",
// //                   }}
// //                 >
// //                   <Typography variant="body1" color="textDisabled">
// //                     No Image
// //                   </Typography>
// //                 </Box>
// //               )}

// //               <Stack direction="column">
// //                 <Box
// //                   display="flex"
// //                   alignItems="start"
// //                   justifyContent="space-between"
// //                 >
// //                   <Typography
// //                     // color="primary"
// //                     fontSize="14px"
// //                     sx={{
// //                       fontWeight: "600",
// //                       lineHeight: "1.5",
// //                       WebkitLineClamp: 1,
// //                       WebkitBoxOrient: "vertical",
// //                       maxHeight: "2.5em",
// //                       minHeight: "2.5em",
// //                     }}
// //                   >
// //                     {/* {`${cls.name} - ${subject.name} - ${topic.name}`} */}
// //                     {/* {`${subject.name} - ${topic.name}`} */}
// //                     {topic.name}
// //                   </Typography>
// //                 </Box>
// //               </Stack>

// //               <Box
// //                 display="flex"
// //                 width="100%"
// //                 justifyContent="space-between"
// //                 alignItems="center"
// //               >
// //                 <Box display="flex" paddingLeft="10px">
// //                   {!data?.is_published ? (
// //                     <TaskAltOutlinedIcon
// //                       color="success"
// //                       sx={{ fontSize: "21px", marginRight: "10px" }}
// //                     />
// //                   ) : (
// //                     <UnpublishedIcon
// //                       color="error"
// //                       sx={{ fontSize: "21px", marginRight: "10px" }}
// //                     />
// //                   )}
// //                 </Box>
// //                 <Box display="flex" alignItems="center">
// //                   <Button
// //                     onClick={() =>
// //                       handleOpenPalioTopics(
// //                         cls.id,
// //                         subject.id,
// //                         topic.id,
// //                         cls.name,
// //                         subject.name,
// //                         topic.name,
// //                         topic.subTopics.length
// //                       )
// //                     }
// //                   >
// //                     <Typography
// //                       textTransform="none"
// //                       fontWeight="600"
// //                       fontSize="14px"
// //                     >
// //                       Open
// //                     </Typography>
// //                   </Button>
// //                   <Box display="flex">
// //                     <PopupState variant="popover" popupId="demo-popup-popover">
// //                       {(popupState) => (
// //                         <div>
// //                           <Button
// //                             sx={{
// //                               minWidth: "40px",
// //                               padding: "0px",
// //                             }}
// //                             {...bindTrigger(popupState)}
// //                           >
// //                             <MoreVertIcon color="primary" />
// //                           </Button>
// //                           <Popover
// //                             {...bindPopover(popupState)}
// //                             anchorOrigin={{
// //                               vertical: "center",
// //                               horizontal: "right",
// //                             }}
// //                             transformOrigin={{
// //                               vertical: "top",
// //                               horizontal: "left",
// //                             }}
// //                           >
// //                             <Box
// //                               display="flex"
// //                               flexDirection="column"
// //                               paddingX={1}
// //                               paddingY={1}
// //                               justifyContent="space-around"
// //                             >
// //                               <Button
// //                                 // disabled={data.is_published === true}
// //                                 sx={{
// //                                   width: "100%",
// //                                   display: "flex",
// //                                   justifyContent: "flex-start",
// //                                 }}
// //                                 // onClick={() =>
// //                                 //   handlePublish(data, popupState)
// //                                 // }
// //                               >
// //                                 <Typography
// //                                   textTransform="none"
// //                                   fontWeight="600"
// //                                 >
// //                                   Assign
// //                                 </Typography>
// //                               </Button>
// //                               <Divider />
// //                               <Button
// //                                 disabled={data.is_published === false}
// //                                 sx={{
// //                                   width: "100%",
// //                                   display: "flex",
// //                                   justifyContent: "flex-start",
// //                                 }}
// //                                 onClick={() =>
// //                                   handleUnpublish(data, popupState)
// //                                 }
// //                               >
// //                                 <Typography
// //                                   textTransform="none"
// //                                   fontWeight="600"
// //                                 >
// //                                   Unassign
// //                                 </Typography>
// //                               </Button>
// //                             </Box>
// //                           </Popover>
// //                         </div>
// //                       )}
// //                     </PopupState>
// //                   </Box>
// //                 </Box>
// //               </Box>
// //             </Grid2>
// //           ))
// //         ) : (
// //           <Box width="100%" textAlign="center" marginY={3}>
// //             <Typography variant="h5" color="text.primary" fontWeight="600">
// //               No topics
// //             </Typography>
// //           </Box>
// //         )}
// //       </Grid2>
// //     </Box>
// //   );
// // }
// // {
// //   selectedSubTopicBtn && !selectedDeepSubTopicBtn && (
// //     <Box>
// //       {/* <Box paddingBottom="10px" display="flex" alignItems="center">
// //               <Button
// //                 onClick={() => handleSubTopicBack()}
// //                 variant="outlined"
// //                 sx={{ borderRadius: "10px", border: "2px solid" }}
// //               >
// //                 <Typography
// //                   component="div"
// //                   sx={{
// //                     textTransform: "none",
// //                     display: "flex",
// //                     alignItems: "center",
// //                   }}
// //                   fontSize="18px"
// //                 >
// //                   <ArrowBackIcon fontSize="small" sx={{ marginRight: "5px" }} />{" "}
// //                   Back
// //                 </Typography>
// //               </Button>
// //               <Typography textAlign="center">SubTopics</Typography>
// //             </Box> */}
// //       <Box paddingBottom="10px" display="flex" alignItems="center">
// //         <Button
// //           style={{
// //             display: "flex",
// //             justifyContent: "flex-start",
// //             paddingRight: "0px",
// //             minWidth: "unset",
// //             width: "40px",
// //           }}
// //           onClick={() => handleSubTopicBack()}
// //           // variant="contained"
// //           sx={{ borderRadius: "5px", paddingLeft: "0px" }}
// //         >
// //           <Typography
// //             component="div"
// //             sx={{
// //               textTransform: "none",
// //               display: "flex",
// //               alignItems: "center",
// //             }}
// //             fontSize="18px"
// //             // color="primary"
// //           >
// //             {/* {" "} */}
// //             {/* Back */}
// //           </Typography>
// //           <ArrowCircleLeftIcon
// //             fontSize="large"
// //             sx={{ padding: "0px" }}
// //             // sx={{ marginRight: "5px" }}
// //           />
// //         </Button>
// //         <Typography variant="h5" fontWeight="500" textTransform="capitalize">
// //           {selectedClsName || "Class"} - {selectedSubName || "Subject"} -{" "}
// //           {selectedTopicName || "Topic"} - SubTopics{" "}
// //           {subTopicsCount ? `- ${subTopicsCount}` : ""}
// //         </Typography>
// //       </Box>
// //       <Grid2
// //         container
// //         spacing={3}
// //         style={{
// //           display: "flex",
// //           alignItems: "center",
// //           // padding: "10px",
// //         }}
// //       >
// //         {subTopicsToRender.length > 0 ? (
// //           subTopicsToRender.map(({ cls, subject, topic, subTopic }) => (
// //             <Grid2
// //               key={`${cls.id}-${subject.id}-${topic.id}-${subTopic.id}`}
// //               size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
// //               sx={{
// //                 // border: "1px solid",
// //                 // borderColor: theme.palette.primary.main,
// //                 boxShadow: 3,
// //                 backgroundColor: "#fff",
// //                 display: "flex",
// //                 flexDirection: "column",
// //                 padding: "10px",
// //                 borderRadius: "12px",
// //                 gap: "10px",
// //                 width: {
// //                   xs: "430px",
// //                   sm: "550px",
// //                   md: "230px",
// //                 },
// //                 flexShrink: 0,
// //               }}
// //             >
// //               {subject.id === "math" ? (
// //                 <Box>
// //                   <img
// //                     src={maths}
// //                     alt="img"
// //                     className={styled.course_image}
// //                     style={{ borderRadius: "10px" }}
// //                   />
// //                 </Box>
// //               ) : subject.id === "science" ? (
// //                 <Box>
// //                   <img
// //                     src={science}
// //                     alt="img"
// //                     className={styled.course_image}
// //                     style={{ borderRadius: "10px" }}
// //                   />
// //                 </Box>
// //               ) : subject.id === "chemistry" ? (
// //                 <Box>
// //                   <img
// //                     src={chemistry}
// //                     alt="img"
// //                     className={styled.course_image}
// //                     style={{ borderRadius: "10px" }}
// //                   />
// //                 </Box>
// //               ) : (
// //                 <Box
// //                   sx={{
// //                     background: "#f5f5f5",
// //                     display: "flex",
// //                     justifyContent: "center",
// //                     alignItems: "center",
// //                     width: {
// //                       xs: "400px",
// //                       md: "210px",
// //                     },
// //                     height: {
// //                       xs: "400px",
// //                       md: "200px",
// //                     },
// //                     borderRadius: "20px",
// //                   }}
// //                 >
// //                   <Box textAlign="center">
// //                     <Typography
// //                       variant="body1"
// //                       color="textDisabled"
// //                       sx={{ textAlign: "center" }}
// //                     >
// //                       No Image
// //                     </Typography>
// //                   </Box>
// //                 </Box>
// //               )}

// //               <Stack direction="column">
// //                 <Box
// //                   display="flex"
// //                   alignItems="start"
// //                   justifyContent="space-between"
// //                 >
// //                   <Typography
// //                     // color="primary"
// //                     fontSize="14px"
// //                     sx={{
// //                       fontWeight: "600",
// //                       lineHeight: "1.5",
// //                       WebkitLineClamp: 1,
// //                       WebkitBoxOrient: "vertical",
// //                       maxHeight: "2.5em",
// //                       minHeight: "2.5em",
// //                     }}
// //                   >
// //                     {/* {`${cls.name} - ${subject.name} - ${topic.name} - ${subTopic.name}`} */}
// //                     {subTopic.name}
// //                   </Typography>
// //                 </Box>
// //               </Stack>

// //               <Box
// //                 display="flex"
// //                 width="100%"
// //                 justifyContent="space-between"
// //                 alignItems="center"
// //               >
// //                 <Box display="flex" paddingLeft="10px">
// //                   {!data?.is_published ? (
// //                     <TaskAltOutlinedIcon
// //                       color="success"
// //                       sx={{ fontSize: "21px", marginRight: "10px" }}
// //                     />
// //                   ) : (
// //                     <UnpublishedIcon
// //                       color="error"
// //                       sx={{ fontSize: "21px", marginRight: "10px" }}
// //                     />
// //                   )}
// //                 </Box>
// //                 <Box display="flex" alignItems="center">
// //                   <Button
// //                     onClick={() =>
// //                       handleOpenPalioSubTopics(
// //                         cls.id,
// //                         subject.id,
// //                         topic.id,
// //                         subTopic.id,
// //                         cls.name,
// //                         subject.name,
// //                         topic.name,
// //                         subTopic.name,
// //                         subTopic.deepSubTopics.length
// //                       )
// //                     }
// //                   >
// //                     <Typography
// //                       textTransform="none"
// //                       fontWeight="600"
// //                       fontSize="14px"
// //                     >
// //                       Open
// //                     </Typography>
// //                   </Button>
// //                   <Box display="flex">
// //                     <PopupState variant="popover" popupId="demo-popup-popover">
// //                       {(popupState) => (
// //                         <div>
// //                           <Button
// //                             sx={{
// //                               minWidth: "40px",
// //                               padding: "0px",
// //                             }}
// //                             {...bindTrigger(popupState)}
// //                           >
// //                             <MoreVertIcon color="primary" />
// //                           </Button>
// //                           <Popover
// //                             {...bindPopover(popupState)}
// //                             anchorOrigin={{
// //                               vertical: "center",
// //                               horizontal: "right",
// //                             }}
// //                             transformOrigin={{
// //                               vertical: "top",
// //                               horizontal: "left",
// //                             }}
// //                           >
// //                             <Box
// //                               display="flex"
// //                               flexDirection="column"
// //                               paddingX={1}
// //                               paddingY={1}
// //                               justifyContent="space-around"
// //                             >
// //                               <Button
// //                                 // disabled={data.is_published === true}
// //                                 sx={{
// //                                   width: "100%",
// //                                   display: "flex",
// //                                   justifyContent: "flex-start",
// //                                 }}
// //                                 // onClick={() =>
// //                                 //   handlePublish(data, popupState)
// //                                 // }
// //                               >
// //                                 <Typography
// //                                   textTransform="none"
// //                                   fontWeight="600"
// //                                 >
// //                                   Assign
// //                                 </Typography>
// //                               </Button>
// //                               <Divider />
// //                               <Button
// //                                 disabled={data.is_published === false}
// //                                 sx={{
// //                                   width: "100%",
// //                                   display: "flex",
// //                                   justifyContent: "flex-start",
// //                                 }}
// //                                 onClick={() =>
// //                                   handleUnpublish(data, popupState)
// //                                 }
// //                               >
// //                                 <Typography
// //                                   textTransform="none"
// //                                   fontWeight="600"
// //                                 >
// //                                   Unassign
// //                                 </Typography>
// //                               </Button>
// //                             </Box>
// //                           </Popover>
// //                         </div>
// //                       )}
// //                     </PopupState>
// //                   </Box>
// //                 </Box>
// //               </Box>
// //             </Grid2>
// //           ))
// //         ) : (
// //           <Box width="100%" textAlign="center" mt={5}>
// //             <Typography variant="h6" color="text.secondary">
// //               No subtopics to show
// //             </Typography>
// //           </Box>
// //         )}
// //       </Grid2>
// //     </Box>
// //   );
// // }
// // {
// //   selectedDeepSubTopicBtn && (
// //     <Box>
// //       <Box paddingBottom="10px" display="flex" alignItems="center">
// //         <Button
// //           style={{
// //             display: "flex",
// //             justifyContent: "flex-start",
// //             paddingRight: "0px",
// //             minWidth: "unset",
// //             width: "40px",
// //           }}
// //           onClick={() => handleDeepSubTopicBack()}
// //           // variant="contained"
// //           sx={{ borderRadius: "5px", paddingLeft: "0px" }}
// //         >
// //           <Typography
// //             component="div"
// //             sx={{
// //               textTransform: "none",
// //               display: "flex",
// //               alignItems: "center",
// //             }}
// //             fontSize="18px"
// //             // color="primary"
// //           >
// //             {/* {" "} */}
// //             {/* Back */}
// //           </Typography>
// //           <ArrowCircleLeftIcon
// //             fontSize="large"
// //             sx={{ padding: "0px" }}
// //             // sx={{ marginRight: "5px" }}
// //           />
// //         </Button>
// //         <Typography variant="h5" fontWeight="500" textTransform="capitalize">
// //           {selectedClsName || "Class"} - {selectedSubName || "Subject"} -{" "}
// //           {selectedTopicName || "Topic"} - {selectedSubtopicName || "SubTopic"}{" "}
// //           - DeepSubTopics {deepSubTopicCount ? `- ${deepSubTopicCount}` : ""}
// //         </Typography>
// //       </Box>
// //       <Grid2
// //         container
// //         spacing={3}
// //         style={{
// //           display: "flex",
// //           alignItems: "center",
// //           // padding: "10px",
// //         }}
// //       >
// //         {deepSubTopicsToRender.length > 0 ? (
// //           deepSubTopicsToRender.map(
// //             ({ cls, subject, topic, subTopic, deepSubTopic }) => (
// //               <Grid2
// //                 key={`${cls.id}-${subject.id}-${topic.id}-${subTopic.id}-${deepSubTopic.id}`}
// //                 size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
// //                 sx={{
// //                   // border: "1px solid",
// //                   // borderColor: theme.palette.primary.main,
// //                   backgroundColor: "#fff",
// //                   boxShadow: 3,
// //                   display: "flex",
// //                   flexDirection: "column",
// //                   padding: "10px",
// //                   borderRadius: "12px",
// //                   gap: "10px",
// //                   width: {
// //                     xs: "430px",
// //                     sm: "550px",
// //                     md: "230px",
// //                   },
// //                   flexShrink: 0,
// //                 }}
// //               >
// //                 {subject.id === "math" ? (
// //                   <Box>
// //                     <img
// //                       src={maths}
// //                       alt="img"
// //                       className={styled.course_image}
// //                       style={{ borderRadius: "10px" }}
// //                     />
// //                   </Box>
// //                 ) : subject.id === "science" ? (
// //                   <Box>
// //                     <img
// //                       src={science}
// //                       alt="img"
// //                       className={styled.course_image}
// //                       style={{ borderRadius: "10px" }}
// //                     />
// //                   </Box>
// //                 ) : subject.id === "chemistry" ? (
// //                   <Box>
// //                     <img
// //                       src={chemistry}
// //                       alt="img"
// //                       className={styled.course_image}
// //                       style={{ borderRadius: "10px" }}
// //                     />
// //                   </Box>
// //                 ) : (
// //                   <Box
// //                     sx={{
// //                       background: "#f5f5f5",
// //                       display: "flex",
// //                       justifyContent: "center",
// //                       alignItems: "center",
// //                       width: {
// //                         xs: "400px",
// //                         md: "210px",
// //                       },
// //                       height: {
// //                         xs: "400px",
// //                         md: "200px",
// //                       },
// //                       borderRadius: "20px",
// //                     }}
// //                   >
// //                     <Box textAlign="center">
// //                       <Typography
// //                         variant="body1"
// //                         color="textDisabled"
// //                         sx={{ textAlign: "center" }}
// //                       >
// //                         No Image
// //                       </Typography>
// //                     </Box>
// //                   </Box>
// //                 )}

// //                 <Stack direction="column">
// //                   <Box
// //                   // paddingBottom="15px"
// //                   //   display="flex"
// //                   //   alignItems="start"
// //                   //   justifyContent="space-between"
// //                   >
// //                     <Typography
// //                       // color="primary"
// //                       fontSize="14px"
// //                       sx={{
// //                         fontWeight: "600",
// //                         lineHeight: "1.5",
// //                         WebkitLineClamp: 1,
// //                         WebkitBoxOrient: "vertical",
// //                         maxHeight: "2.5em",
// //                         minHeight: "2.5em",
// //                       }}
// //                     >
// //                       {/* {`${cls.name} - ${subject.name} - ${topic.name} - ${subTopic.name} - ${deepSubTopic.name}`} */}
// //                       {deepSubTopic.name}
// //                     </Typography>
// //                   </Box>
// //                 </Stack>

// //                 <Box
// //                   display="flex"
// //                   width="100%"
// //                   justifyContent="space-between"
// //                   alignItems="center"
// //                 >
// //                   <Box display="flex" paddingLeft="10px">
// //                     {!data?.is_published ? (
// //                       <TaskAltOutlinedIcon
// //                         color="success"
// //                         sx={{ fontSize: "21px", marginRight: "10px" }}
// //                       />
// //                     ) : (
// //                       <UnpublishedIcon
// //                         color="error"
// //                         sx={{ fontSize: "21px", marginRight: "10px" }}
// //                       />
// //                     )}
// //                   </Box>
// //                   <Box display="flex" alignItems="center">
// //                     {/* <Button
// //                                      onClick={() =>
// //                                        handleOpenPalioSubject(
// //                                          cls.id,
// //                                          subject.id,
// //                                          topic.id,
// //                                          subTopic.id
// //                                        )
// //                                      }
// //                                    >
// //                                      <Typography
// //                                        textTransform="none"
// //                                        fontWeight="600"
// //                                        fontSize="14px"
// //                                      >
// //                                        Enable
// //                                      </Typography>
// //                                    </Button> */}
// //                     <Box display="flex">
// //                       <PopupState
// //                         variant="popover"
// //                         popupId="demo-popup-popover"
// //                       >
// //                         {(popupState) => (
// //                           <div>
// //                             <Button
// //                               sx={{
// //                                 minWidth: "40px",
// //                                 paddingBottom: "3px",
// //                               }}
// //                               {...bindTrigger(popupState)}
// //                             >
// //                               <MoreVertIcon color="primary" />
// //                             </Button>
// //                             <Popover
// //                               {...bindPopover(popupState)}
// //                               anchorOrigin={{
// //                                 vertical: "center",
// //                                 horizontal: "right",
// //                               }}
// //                               transformOrigin={{
// //                                 vertical: "top",
// //                                 horizontal: "left",
// //                               }}
// //                             >
// //                               <Box
// //                                 display="flex"
// //                                 flexDirection="column"
// //                                 paddingX={1}
// //                                 paddingY={1}
// //                                 justifyContent="space-around"
// //                               >
// //                                 <Button
// //                                   // disabled={data.is_published === true}
// //                                   sx={{
// //                                     width: "100%",
// //                                     display: "flex",
// //                                     justifyContent: "flex-start",
// //                                   }}
// //                                   // onClick={() =>
// //                                   //   handlePublish(data, popupState)
// //                                   // }
// //                                 >
// //                                   <Typography
// //                                     textTransform="none"
// //                                     fontWeight="600"
// //                                   >
// //                                     Assign
// //                                   </Typography>
// //                                 </Button>
// //                                 <Divider />
// //                                 <Button
// //                                   disabled={data.is_published === false}
// //                                   sx={{
// //                                     width: "100%",
// //                                     display: "flex",
// //                                     justifyContent: "flex-start",
// //                                   }}
// //                                   onClick={() =>
// //                                     handleUnpublish(data, popupState)
// //                                   }
// //                                 >
// //                                   <Typography
// //                                     textTransform="none"
// //                                     fontWeight="600"
// //                                   >
// //                                     Unassign
// //                                   </Typography>
// //                                 </Button>
// //                               </Box>
// //                             </Popover>
// //                           </div>
// //                         )}
// //                       </PopupState>
// //                     </Box>
// //                   </Box>
// //                 </Box>
// //               </Grid2>
// //             )
// //           )
// //         ) : (
// //           <Box width="100%" textAlign="center" mt={5}>
// //             <Typography variant="h6" color="text.secondary">
// //               No subtopics to show
// //             </Typography>
// //           </Box>
// //         )}
// //       </Grid2>
// //     </Box>
// //   );
// // }

// // import React, { useState, useEffect } from "react";
// // import {
// //   Box,
// //   Typography,
// //   List,
// //   ListItemIcon,
// //   ListItemButton,
// //   ListItemText,
// //   Button,
// //   CircularProgress,
// //   Backdrop,
// //   InputAdornment,
// //   TextField,
// //   Drawer,
// //   IconButton,
// //   useMediaQuery,
// //   useTheme,
// // } from "@mui/material";
// // // import HeaderComponent from "../../component/header/HeaderComponent";
// // import styled1 from "./PalioStdViewPage.module.css";
// // // import FooterComponent from "../../component/footer/FooterComponent";
// // import { styled } from "@mui/material/styles";
// // import ArrowForwardIosSharpIcon from "@mui/icons-material/ArrowForwardIosSharp";
// // import MuiAccordion from "@mui/material/Accordion";
// // import MuiAccordionSummary, {
// //   accordionSummaryClasses,
// // } from "@mui/material/AccordionSummary";
// // import MuiAccordionDetails from "@mui/material/AccordionDetails";
// // // import CourseVideoPage from "../coursesPage/CourseVideoPage";
// // // import CoursePdfPage from "./CoursePdfPage";
// // import { useParams, useLocation, useNavigate } from "react-router-dom";
// // // import { getCourseApi } from "../../service/services/moduleApi";
// // import CheckIcon from "@mui/icons-material/Check";
// // import CheckCircleIcon from "@mui/icons-material/CheckCircle";
// // // import {
// // //   updateAssignmentViewed,
// // //   updateSubTopicProgressApi,
// // //   updateAssignmentProgress,
// // //   updateTopicProgressApi,
// // // } from "../../service/services/moduleApi";
// // import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
// // import MenuIcon from "@mui/icons-material/Menu";
// // import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";

// // const Accordion = styled((props) => (
// //   <MuiAccordion disableGutters elevation={0} square {...props} />
// // ))(({ theme }) => ({
// //   "&:not(:last-child)": {
// //     borderBottom: `1px solid ${theme.palette.divider}`,
// //   },
// //   "&::before": {
// //     display: "none",
// //   },
// // }));

// // const AccordionSummary = styled((props) => (
// //   <MuiAccordionSummary
// //     expandIcon={<ArrowForwardIosSharpIcon sx={{ fontSize: "0.9rem" }} />}
// //     {...props}
// //   />
// // ))(({ theme }) => ({
// //   flexDirection: "row-reverse",
// //   [`& .${accordionSummaryClasses.expandIconWrapper}.${accordionSummaryClasses.expanded}`]:
// //     {
// //       transform: "rotate(90deg)",
// //     },
// //   [`& .${accordionSummaryClasses.content}`]: {
// //     marginLeft: theme.spacing(1),
// //   },
// // }));

// // const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({}));

// // const PalioStdViewPage = () => {
// //   const theme = useTheme();
// //   const isMobile = useMediaQuery(theme.breakpoints.down("md"));
// //   const [drawerOpen, setDrawerOpen] = useState(false);
// //   const [expanded, setExpanded] = useState(null);
// //   const [courseData, setCourseData] = useState([]);
// //   const [selectedTabItem, setSelectedTabItem] = useState("");
// //   const [completedSubtopics, setCompletedSubtopics] = useState([]);
// //   const [completedTopics, setCompletedTopics] = useState([]);
// //   const [selectedTopicId, setSelectedTopicId] = useState("");
// //   const [completedAssignments, setCompletedAssignments] = useState([]);
// //   const [completedQuiz, setCompletedQuiz] = useState([]);
// //   const [selectedQuizTopic, setSelectedQuizTopic] = useState("");
// //   const [selectedAssignmentTopic, setSelectedAssignmentTopic] = useState("");
// //   const [adminPage, setAdminPage] = useState(false);
// //   const location = useLocation().state;
// //   let { topicId, subTopicId } = useLocation().state || {};
// //   const [assignmentProgress, setAssignmentProgress] = useState(false);
// //   const { id: courseId } = useParams();
// //   const navigate = useNavigate();

// //   //   useEffect(() => {
// //   //     window.scrollTo(0, 0);

// //   //     const savedTopic = JSON.parse(localStorage.getItem("selectedTopic"));
// //   //     const savedSubTopic = JSON.parse(localStorage.getItem("selectedSubTopic"));

// //   //     const getRole = window.localStorage.getItem("role");
// //   //     if (getRole === "admin") {
// //   //       setAdminPage(true);
// //   //     }

// //   //     if (savedTopic && savedSubTopic) {
// //   //       setExpanded(savedTopic.topic_id);
// //   //       setSelectedTabItem(savedSubTopic);
// //   //       setSelectedQuizTopic(savedTopic);
// //   //       setSelectedAssignmentTopic(savedTopic);
// //   //     } else if (location?.topicId && location?.subTopicId) {
// //   //       setExpanded(location.topicId.topic_id);
// //   //       setSelectedTabItem(location.subTopicId);
// //   //       setSelectedQuizTopic(location.topicId);
// //   //       setSelectedAssignmentTopic(location.topicId);

// //   //       localStorage.setItem("selectedTopic", JSON.stringify(location.topicId));
// //   //       localStorage.setItem(
// //   //         "selectedSubTopic",
// //   //         JSON.stringify(location.subTopicId)
// //   //       );
// //   //     } else if (courseData?.topic?.length > 0) {
// //   //       const firstTopic = courseData?.topic?.[0];
// //   //       const firstSubTopic = firstTopic?.subTopic?.[0];
// //   //       setExpanded(firstTopic?.topic_id);
// //   //       setSelectedTabItem(firstSubTopic);
// //   //     }

// //   //     fetchData();
// //   //   }, []);

// //   //   const fetchData = async () => {
// //   //     const courseData = await getCourseApi(courseId);

// //   //     if (courseData?.data?.getCourse) {
// //   //       const course = courseData.data.getCourse;
// //   //       setCourseData(course);

// //   //       course.topic = course.topic.map((eachTopic) => {
// //   //         const subTopicTime =
// //   //           eachTopic.subTopic?.reduce((sum, sub) => sum + (sub.time || 0), 0) ||
// //   //           0;

// //   //         const quizTime =
// //   //           eachTopic.quiz?.reduce((sum, quiz) => sum + (quiz.time || 0), 0) || 0;

// //   //         return {
// //   //           ...eachTopic,
// //   //           totalTime: subTopicTime + quizTime,
// //   //         };
// //   //       });

// //   //       // if (course?.topic?.length > 0) {
// //   //       //   course.topic.forEach((topic) => {
// //   //       //     const topicTime = topic.subTopic?.reduce(
// //   //       //       (sum, sub) => sum + (sub.time || 0),
// //   //       //       0
// //   //       //     );
// //   //       //     console.log(
// //   //       //       `Time for "${topic.topic_title}": ${topicTime} minutes`
// //   //       //     );
// //   //       //   });
// //   //       // }

// //   //       const savedTopic = JSON.parse(localStorage.getItem("selectedTopic"));
// //   //       const savedSubTopic = JSON.parse(
// //   //         localStorage.getItem("selectedSubTopic")
// //   //       );

// //   //       if (savedTopic && savedSubTopic) {
// //   //         setExpanded(savedTopic.topic_id);
// //   //         setSelectedTabItem(savedSubTopic);
// //   //       } else if (location?.topicId && location?.subTopicId) {
// //   //         setExpanded(location.topicId.topic_id);
// //   //         setSelectedTabItem(location.subTopicId);

// //   //         localStorage.setItem("selectedTopic", JSON.stringify(location.topicId));
// //   //         localStorage.setItem(
// //   //           "selectedSubTopic",
// //   //           JSON.stringify(location.subTopicId)
// //   //         );
// //   //       } else if (course.topic?.length > 0) {
// //   //         const firstTopic = course.topic[0];
// //   //         const firstSubTopic = firstTopic.subTopic?.[0];

// //   //         setExpanded(firstTopic.topic_id);
// //   //         setSelectedTabItem(firstSubTopic);
// //   //       }

// //   //       if (
// //   //         savedSubTopic &&
// //   //         savedSubTopic?.sub_topic_id &&
// //   //         course.topic?.[0]?.subTopic?.[0] &&
// //   //         // !savedSubTopic.sub_topic_file_type.includes("mp4") &&
// //   //         !course.topic[0].subTopic[0].sub_topic_file_type.includes("mp4") &&
// //   //         !(window.localStorage.getItem("role") === "admin")
// //   //       ) {
// //   //         setCompletedSubtopics((prev) => [
// //   //           ...new Set([...prev, savedSubTopic.sub_topic_id]),
// //   //         ]);
// //   //         await updateSubTopicProgressApi(savedSubTopic);
// //   //       }

// //   //       const completed = course.topic
// //   //         .filter((topic) => isTopicViewed(topic))
// //   //         .map((topic) => topic.topic_id);
// //   //       setCompletedTopics(completed);
// //   //     }
// //   //   };
// //   //   const handleChange = (panel) => (event, newExpanded) => {
// //   //     setExpanded(newExpanded ? panel : false);
// //   //   };

// //   //   const isTopicViewed = (topic) => {
// //   //     const allSubtopicsViewed =
// //   //       topic.subTopic?.every((sub) => sub.is_viewed) ?? true;
// //   //     const allQuizzesViewed =
// //   //       topic.quiz?.every((quiz) => quiz.is_viewed) ?? true;
// //   //     const allAssignmentsViewed =
// //   //       topic.assignment?.every((assignment) => assignment.is_viewed) ?? true;

// //   //     return allSubtopicsViewed && allQuizzesViewed && allAssignmentsViewed;
// //   //   };

// //   //   const markTopicComplete = (topicId) => {
// //   //     setCompletedTopics((prev) => [...new Set([...prev, topicId])]);
// //   //   };

// //   // const checkAndUpdateTopicCompletion = (topic) => {
// //   //   const allSubtopicsViewed = topic.subTopic?.every((sub) => sub.is_viewed || completedSubtopics.includes(sub.sub_topic_id)) ?? true;
// //   //   const allQuizzesViewed = topic.quiz?.every((quiz) => quiz.is_viewed || completedQuiz.includes(quiz.quiz_id)) ?? true;
// //   //   const allAssignmentsViewed = topic.assignment?.every((assignment) => assignment.is_viewed || completedAssignments.includes(assignment.assignment_id)) ?? true;

// //   //   if (allSubtopicsViewed && allQuizzesViewed && allAssignmentsViewed) {
// //   //     setCompletedTopics((prev) => {
// //   //       if (!prev.includes(topic.topic_id)) {
// //   //         console.log(`✅ Topic Completed: ${topic.topic_title}`);
// //   //         updateTopicProgressApi(topic.topic_id);
// //   //         return [...prev, topic.topic_id];
// //   //       }
// //   //       return prev;
// //   //     });
// //   //   }
// //   // };

// //   //   const today = new Date().toISOString().split("T")[0];

// //   //   const handleListItemClick = async (item, topic) => {
// //   //     if (isMobile) {
// //   //       setDrawerOpen(false);
// //   //     }

// //   //     if (
// //   //       item?.assignment_id &&
// //   //       today < new Date(item?.start_date).toISOString().split("T")[0]
// //   //     ) {
// //   //       alert(
// //   //         `Cannot view this assignment it opens on ${new Date(item.start_date).toISOString().split("T")[0]}`
// //   //       );
// //   //     } else {
// //   //       localStorage.setItem("selectedTopic", JSON.stringify(topic));
// //   //       localStorage.setItem("selectedSubTopic", JSON.stringify(item));
// //   //       setSelectedTabItem(item);
// //   //       setSelectedAssignmentTopic(topic);
// //   //       setSelectedQuizTopic(topic);
// //   //       setSelectedTopicId(topic);

// //   //       let response;
// //   //       let response2;
// //   //       let viewResponse;
// //   //       try {
// //   //         if (item?.assignment_id && !adminPage) {
// //   //           response = await updateAssignmentViewed(item.assignment_id);
// //   //           if (response) {
// //   //             if (response.assignment_submission_stage === "submitted") {
// //   //               setCompletedAssignments((prev) => [
// //   //                 ...new Set([...prev, item.assignment_id]),
// //   //               ]);
// //   //               response2 = await updateAssignmentProgress(item.assignment_id);
// //   //             }
// //   //             window.sessionStorage.setItem(
// //   //               "assignment_submission_id",
// //   //               response.assignment_submission_id
// //   //             );
// //   //           }
// //   //         } else if (item?.quiz_id) {
// //   //           // console.log("quiz");
// //   //           return;
// //   //         } else if (!item?.sub_topic_file_type?.includes("mp4") && !adminPage) {
// //   //           setCompletedSubtopics((prev) => [
// //   //             ...new Set([...prev, item.sub_topic_id]),
// //   //           ]);
// //   //           if (!item.is_viewed && !adminPage) {
// //   //             viewResponse = await updateSubTopicProgressApi(item);
// //   //           }
// //   //           // setScreenLoader(true);
// //   //           // viewResponse = await updateSubTopicViewedApi(item);
// //   //         }
// //   //         // checkAndUpdateTopicCompletion(topic);
// //   //       } catch (error) {
// //   //         throw error;
// //   //       }
// //   //     }
// //   //     // finally{
// //   //     //   setScreenLoader(false);
// //   //     //   return viewResponse();
// //   //     // }
// //   //   };

// //   //   const markSubtopicComplete = async (subTopicId, topicId) => {
// //   //     setCompletedSubtopics((prev) => [...new Set([...prev, subTopicId])]);

// //   //     const topic = courseData.topic.find((t) => t.topic_id === topicId);
// //   //     if (
// //   //       topic &&
// //   //       topic.subTopic.every(
// //   //         (sub) =>
// //   //           completedSubtopics.includes(sub.sub_topic_id) ||
// //   //           sub.sub_topic_id === subTopicId
// //   //       )
// //   //     ) {
// //   //       setCompletedTopics((prev) => [...new Set([...prev, topicId])]);
// //   //     }
// //   //   };

// //   //   const handleVideoEnd = async () => {
// //   //     if (!selectedTabItem) return;

// //   //     markSubtopicComplete(
// //   //       selectedTabItem.sub_topic_id,
// //   //       selectedTopicId.topic_id
// //   //     );

// //   //     const currentTopicIndex = courseData.topic.findIndex((topic) =>
// //   //       topic.subTopic.some(
// //   //         (sub) => sub.sub_topic_id === selectedTabItem.sub_topic_id
// //   //       )
// //   //     );

// //   //     const currentSubTopicIndex = courseData.topic[
// //   //       currentTopicIndex
// //   //     ].subTopic.findIndex(
// //   //       (sub) => sub.sub_topic_id === selectedTabItem.sub_topic_id
// //   //     );

// //   //     if (
// //   //       currentSubTopicIndex <
// //   //       courseData.topic[currentTopicIndex].subTopic.length - 1
// //   //     ) {
// //   //       const nextSubTopic =
// //   //         courseData.topic[currentTopicIndex].subTopic[currentSubTopicIndex + 1];

// //   //       if (
// //   //         nextSubTopic.sub_topic_file?.toLowerCase().includes("mp4") ||
// //   //         nextSubTopic.sub_topic_file_type?.toLowerCase().includes("mp4") ||
// //   //         nextSubTopic.sub_topic_file_type?.toLowerCase().includes("image") ||
// //   //         nextSubTopic.sub_topic_file_type?.toLowerCase().includes("pdf") ||
// //   //         nextSubTopic.sub_topic_file?.toLowerCase().includes("pdf") ||
// //   //         nextSubTopic.sub_topic_type === "quiz"
// //   //       ) {
// //   //         setSelectedTabItem(nextSubTopic);
// //   //       }
// //   //     } else if (currentTopicIndex < courseData.topic.length - 1) {
// //   //       const nextTopic = courseData.topic[currentTopicIndex + 1];
// //   //       if (nextTopic.subTopic && nextTopic.subTopic[0]) {
// //   //         setExpanded(courseData.topic[currentTopicIndex + 1].topic_id);
// //   //         setSelectedTabItem(nextTopic.subTopic[0]);
// //   //         setCompletedSubtopics((prev) => [
// //   //           ...new Set([...prev, nextTopic.subTopic[0].sub_topic_id]),
// //   //         ]);
// //   //         if (!adminPage) {
// //   //           try {
// //   //             await updateSubTopicProgressApi(nextTopic.subTopic[0]);
// //   //           } catch (error) {
// //   //             throw error;
// //   //           }
// //   //         }
// //   //       }
// //   //     }
// //   //   };

// //   //   const markAssignmentComplete = (assignmentId) => {
// //   //     setCompletedAssignments((prev) => [...new Set([...prev, assignmentId])]);
// //   //   };

// //   //   const handleVideoCompletion = async (selectedTabItem) => {
// //   //     let response;
// //   //     if (
// //   //       selectedTabItem?.sub_topic_file?.toLowerCase().includes("mp4") ||
// //   //       selectedTabItem.sub_topic_file_type?.toLowerCase().includes("mp4")
// //   //     ) {
// //   //       handleVideoEnd();
// //   //     }
// //   //     if (completedSubtopics && !adminPage) {
// //   //       try {
// //   //         response = await updateSubTopicProgressApi(selectedTabItem);
// //   //       } catch (error) {
// //   //         throw error;
// //   //       }
// //   //     }
// //   //   };

// //   //   const handleBackButton = () => {
// //   //     localStorage.removeItem("selectedSubTopic");
// //   //     localStorage.removeItem("selectedTopic");
// //   //     if (adminPage) {
// //   //       navigate(`/dashboard/edit/course/${courseId}`);
// //   //     } else {
// //   //       navigate(`/courses/${courseId}`);
// //   //     }
// //   //   };

// //   //   const handleEditCourse = () => {
// //   //     navigate(`/dashboard/edit/course/${courseId}`, {
// //   //       state: {
// //   //         showTopics: true,
// //   //         activeTab: 1,
// //   //         selectedComponent: "topics",
// //   //       },
// //   //     });
// //   //   };

// // //   const renderContentList = () => (
// // //     <List component="nav" className={styled1.dashboard_main_menu_container}>
// // //       {courseData &&
// // //         courseData.topic &&
// // //         courseData.topic.map((eachTopic) => (
// // //           <Accordion
// // //             expanded={expanded === eachTopic.topic_id}
// // //             onChange={handleChange(eachTopic.topic_id)}
// // //             key={eachTopic.topic_id}
// // //           >
// // //             <AccordionSummary
// // //               aria-controls="panel1d-content"
// // //               id={eachTopic.topic_id}
// // //             >
// // //               <Box
// // //                 sx={{
// // //                   display: "flex",
// // //                   width: "100%",
// // //                   justifyContent: "space-between",
// // //                   alignItems: "center",
// // //                 }}
// // //               >
// // //                 <Box>
// // //                   <Box>
// // //                     <Typography
// // //                       fontWeight="500"
// // //                       sx={{
// // //                         // textOverflow: "ellipsis",
// // //                         // whiteSpace: "nowrap",
// // //                         // overflow: "hidden",
// // //                         // display: "inline-block",
// // //                         width: "120%",
// // //                       }}
// // //                       title={eachTopic.topic_title}
// // //                     >
// // //                       {eachTopic.topic_title}
// // //                     </Typography>
// // //                   </Box>
// // //                   {eachTopic.totalTime > 0 && (
// // //                     <Box display="flex" alignItems="center" marginTop="5px">
// // //                       <AccessTimeOutlinedIcon
// // //                         color="primary"
// // //                         fontSize="small"
// // //                         sx={{ marginRight: "6px" }}
// // //                       />
// // //                       <Typography variant="body2">
// // //                         {eachTopic.totalTime} min
// // //                       </Typography>
// // //                     </Box>
// // //                   )}
// // //                 </Box>
// // //                 {!adminPage && (
// // //                   <Box>
// // //                     <ListItemIcon
// // //                       sx={{
// // //                         display: "flex",
// // //                         justifyContent: "flex-end",
// // //                       }}
// // //                     >
// // //                       {(eachTopic?.is_viewed ||
// // //                         completedTopics.includes(eachTopic?.topic_id)) && (
// // //                         <CheckCircleIcon color="success" />
// // //                       )}
// // //                     </ListItemIcon>
// // //                   </Box>
// // //                 )}
// // //               </Box>
// // //             </AccordionSummary>
// // //             <AccordionDetails>
// // //               {eachTopic.subTopic.map((eachSubTopic) => (
// // //                 <ListItemButton
// // //                   key={eachSubTopic.sub_topic_id}
// // //                   selected={
// // //                     selectedTabItem?.sub_topic_id === eachSubTopic.sub_topic_id
// // //                   }
// // //                   onClick={() => handleListItemClick(eachSubTopic, eachTopic)}
// // //                   sx={{
// // //                     borderRadius: "8px",
// // //                     display: "flex",
// // //                     justifyContent: "space-between",
// // //                     // width:"10%",
// // //                   }}
// // //                 >
// // //                   <Box>
// // //                     <ListItemText>
// // //                       <Typography
// // //                         fontWeight={
// // //                           eachSubTopic.sub_topic_id ===
// // //                           selectedTabItem?.sub_topic_id
// // //                             ? "600"
// // //                             : "400"
// // //                         }
// // //                         color={
// // //                           eachSubTopic.sub_topic_id ===
// // //                           selectedTabItem?.sub_topic_id
// // //                             ? "primary"
// // //                             : ""
// // //                         }
// // //                         sx={{
// // //                           // textOverflow: "ellipsis",
// // //                           // whiteSpace: "nowrap",
// // //                           // overflow: "hidden",
// // //                           // display: "inline-block",
// // //                           width: "120%",
// // //                         }}
// // //                         title={eachSubTopic.sub_topic_title}
// // //                       >
// // //                         {eachSubTopic.sub_topic_title}
// // //                       </Typography>
// // //                     </ListItemText>
// // //                     {eachSubTopic?.time === undefined ? (
// // //                       ""
// // //                     ) : eachSubTopic?.time === 0 ? (
// // //                       ""
// // //                     ) : (
// // //                       <Box display="flex" alignItems="center">
// // //                         <ListItemIcon sx={{ minWidth: "30px" }}>
// // //                           <AccessTimeOutlinedIcon
// // //                             color="primary"
// // //                             fontSize="small"
// // //                             sx={{ paddingRight: "0px" }}
// // //                           />
// // //                         </ListItemIcon>
// // //                         <ListItemText>
// // //                           <Typography variant="body2">
// // //                             {eachSubTopic?.time} min
// // //                           </Typography>
// // //                         </ListItemText>
// // //                       </Box>
// // //                     )}
// // //                   </Box>
// // //                 </ListItemButton>
// // //               ))}
// // //             </AccordionDetails>
// // //           </Accordion>
// // //         ))}
// // //     </List>
// // //   );

// // //   return (
// // //     <>
// // //       <Box
// // //         sx={{
// // //           display: "flex",
// // //           justifyContent: "center",
// // //         }}
// // //       >
// // //         <Box
// // //           display="flex"
// // //           justifyContent="space-between"
// // //           sx={{
// // //             width: { xs: "100%", sm: "100%", md: "98%", lg: "98%", xl: "98%" },
// // //             paddingX: "10px",
// // //           }}
// // //         >
// // //           <Box
// // //             width={!adminPage ? "100%" : "auto"}
// // //             display="flex"
// // //             gap={2}
// // //             justifyContent={isMobile ? "space-between" : "left"}
// // //             alignItems="center"
// // //           >
// // //             <Box>
// // //               {isMobile && (
// // //                 <Button
// // //                   variant="outlined"
// // //                   onClick={() => setDrawerOpen(true)}
// // //                   sx={{ padding: 0, borderRadius: "5px" }}
// // //                 >
// // //                   <MenuIcon fontSize="large" />
// // //                 </Button>
// // //               )}
// // //             </Box>
// // //             <Box>
// // //               <Button
// // //                 variant="contained"
// // //                 onClick={() => handleBackButton()}
// // //                 startIcon={<ArrowBackOutlinedIcon fontSize="medium" />}
// // //                 sx={{
// // //                   fontWeight: "600",
// // //                   fontSize: "18px",
// // //                   textTransform: "none",
// // //                   borderRadius: "5px",
// // //                 }}
// // //               >
// // //                 Back
// // //               </Button>
// // //             </Box>
// // //           </Box>
// // //         </Box>
// // //       </Box>
// // //       {/* {isMobile && (
// // //         <Button  variant="outlined" onClick={() => setDrawerOpen(true)} sx={{ padding: 0, borderRadius:"5px" }}>
// // //           <MenuIcon fontSize="large" />
// // //         </Button>
// // //       )} */}
// // //       <div className={styled1.dashboard_main_conatiner}>
// // //         <Box
// // //           sx={{
// // //             width: { xs: "100%", sm: "100%", md: "98%", lg: "98%", xl: "98%" },
// // //             display: "grid",
// // //             gridTemplateColumns: {
// // //               md: "1fr 3fr",
// // //               xl: "1.3fr 5fr",
// // //             },
// // //             gap: "20px",
// // //           }}
// // //         >
// // //           {/* Mobile Drawer */}
// // //           {isMobile && (
// // //             <Drawer
// // //               anchor="left"
// // //               open={drawerOpen}
// // //               onClose={() => setDrawerOpen(false)}
// // //               sx={{
// // //                 "& .MuiDrawer-paper": {
// // //                   width: "80%",
// // //                   maxWidth: "300px",
// // //                   padding: "10px",
// // //                 },
// // //               }}
// // //             >
// // //               {renderContentList()}
// // //             </Drawer>
// // //           )}

// // //           {/* Desktop Accordion */}
// // //           {!isMobile && (
// // //             <Box
// // //               className={styled1.dashboard_menu_conatiner}
// // //               sx={{
// // //                 display: "flex",
// // //                 flexDirection: "column",
// // //                 maxHeight: "80vh",
// // //                 overflowY: "scroll",
// // //               }}
// // //             >
// // //               {renderContentList()}
// // //             </Box>
// // //           )}

// // //           <Box
// // //             sx={{
// // //               display: "flex",
// // //               flexDirection: "column",
// // //               gap: "20px",
// // //             }}
// // //           >
// // //             {/* {selectedTabItem &&
// // //               (selectedTabItem.sub_topic_file?.toLowerCase().includes("mp4") ||
// // //               selectedTabItem.sub_topic_file_type
// // //                 ?.toLowerCase()
// // //                 .includes("mp4") ? (
// // //                 <Box>
// // //                   <CourseVideoPage
// // //                     key={selectedTabItem.sub_topic_id}
// // //                     data={selectedTabItem}
// // //                     onVideoEnd={() => handleVideoCompletion(selectedTabItem)}
// // //                   />
// // //                 </Box>
// // //               ) : (
// // //                 <Box
// // //                   sx={{
// // //                     borderRadius: "30px",
// // //                   }}
// // //                   display="flex"
// // //                   flexDirection="column"
// // //                 >
// // //                   <Box>
// // //                     <CoursePdfPage
// // //                       key={selectedTabItem.sub_topic_id}
// // //                       data={selectedTabItem}
// // //                       quizTopic={selectedQuizTopic}
// // //                       assignmentTopic={selectedAssignmentTopic}
// // //                       onAssignmentSubmit={markAssignmentComplete}
// // //                       onAssignmentTopicSubmit={markTopicComplete}
// // //                     />
// // //                   </Box>
// // //                   <Box display="flex" justifyContent="end"></Box>
// // //                 </Box>
// // //               ))} */}
// // //             {selectedTabItem && <Box>HI</Box>}
// // //           </Box>
// // //         </Box>
// // //       </div>
// // //       {/* <FooterComponent /> */}
// // //     </>
// // //   );
// // // };

// // // export default PalioStdViewPage;


// // {!selectedSubBtn && !selectedSubTopicBtn && (
// //           <Box>
// //             <Box paddingBottom="10px" display="flex" alignItems="center">
// //               <Button
// //                 style={{
// //                   display: "flex",
// //                   justifyContent: "flex-start",
// //                   paddingRight: "0px",
// //                   minWidth: "unset",
// //                   width: "40px",
// //                 }}
// //                 onClick={() => handleTopicBack()}
// //                 // variant="contained"
// //                 sx={{ borderRadius: "5px", paddingLeft: "0px" }}
// //               >
// //                 <Typography
// //                   component="div"
// //                   sx={{
// //                     textTransform: "none",
// //                     display: "flex",
// //                     alignItems: "center",
// //                   }}
// //                   fontSize="18px"
// //                 // color="primary"
// //                 >
// //                   {/* {" "} */}
// //                   {/* Back */}
// //                 </Typography>
// //                 <ArrowCircleLeftIcon
// //                   fontSize="large"
// //                   sx={{ padding: "0px" }}
// //                 // sx={{ marginRight: "5px" }}
// //                 />
// //               </Button>
// //               <Typography
// //                 variant="h5"
// //                 fontWeight="500"
// //                 textTransform="capitalize"
// //               >
// //                 {/* {selectedClsName || "Class"} -  */}
// //                 {selectedSubName || "Subject"} - Topics{" "}
// //                 {/* {topicsCount ? `- ${topicsCount}` : ""} */}
// //               </Typography>
// //             </Box>
// //             {screenLoader ? (
// //               <Box height="90vh" display="flex" justifyContent="center" alignItems="center">
// //                 <CircularProgress color="primary" />
// //               </Box>
// //             ) : (
// //               <Grid2
// //                 container
// //                 spacing={3}
// //                 style={{
// //                   display: "flex",
// //                   alignItems: "center",
// //                   // padding: "10px",
// //                 }}
// //               >
// //                 <motion.div
// //                   variants={containerVariants}
// //                   initial="hidden"
// //                   animate="visible"
// //                   style={{
// //                     display: "flex",
// //                     flexWrap: "wrap",
// //                     gap: "16px",
// //                     width: "100%",
// //                   }}
// //                 >
// //                   {/* {topicsToRender.length > 0 ? (
// //                   topicsToRender.map(({ cls, subject, topic }) => (
// //                     <motion.div
// //                       key={`${cls.id}-${subject.id}`}
// //                       variants={cardVariants}
// //                     >
// //                       <Grid2
// //                         key={`${cls.id}-${subject.id}-${topic.id}`}
// //                         size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
// //                         sx={{
// //                           display: "flex",
// //                           flexDirection: "column",
// //                           boxShadow: 3,
// //                           backgroundColor: "#fff",
// //                           padding: "10px",
// //                           borderRadius: "12px",
// //                           gap: "10px",
// //                           width: {
// //                             xs: "430px",
// //                             sm: "550px",
// //                             md: "230px",
// //                           },
// //                           flexShrink: 0,
// //                         }}
// //                       >
// //                         {subject.id === "math" ? (
// //                           <Box>
// //                             <img
// //                               src={maths}
// //                               alt="img"
// //                               className={styled.course_image}
// //                               style={{ borderRadius: "10px" }}
// //                             />
// //                           </Box>
// //                         ) : subject.id === "science" ? (
// //                           <Box>
// //                             <img
// //                               src={science}
// //                               alt="img"
// //                               className={styled.course_image}
// //                               style={{ borderRadius: "10px" }}
// //                             />
// //                           </Box>
// //                         ) : subject.id === "chemistry" ? (
// //                           <Box>
// //                             <img
// //                               src={chemistry}
// //                               alt="img"
// //                               className={styled.course_image}
// //                               style={{ borderRadius: "10px" }}
// //                             />
// //                           </Box>
// //                         ) : (
// //                           <Box
// //                             sx={{
// //                               background: "#f5f5f5",
// //                               display: "flex",
// //                               justifyContent: "center",
// //                               alignItems: "center",
// //                               width: {
// //                                 xs: "400px",
// //                                 md: "210px",
// //                               },
// //                               height: {
// //                                 xs: "400px",
// //                                 md: "200px",
// //                               },
// //                               borderRadius: "20px",
// //                             }}
// //                           >
// //                             <Typography variant="body1" color="textDisabled">
// //                               No Image
// //                             </Typography>
// //                           </Box>
// //                         )}

// //                         <Stack direction="column">
// //                           <Box
// //                             display="flex"
// //                             alignItems="start"
// //                             justifyContent="space-between"
// //                           >
// //                             <Typography
// //                               fontSize="14px"
// //                               sx={{
// //                                 fontWeight: "600",
// //                                 lineHeight: "1.5",
// //                                 WebkitLineClamp: 1,
// //                                 WebkitBoxOrient: "vertical",
// //                                 maxHeight: "2.5em",
// //                                 minHeight: "2.5em",
// //                               }}
// //                             >
// //                               {`${cls.name} - ${subject.name} - ${topic.name}`}
// //                               {`${subject.name} - ${topic.name}`}
// //                               {topic.name}
// //                             </Typography>
// //                           </Box>
// //                         </Stack>

// //                         <Box
// //                           display="flex"
// //                           width="100%"
// //                           justifyContent="space-between"
// //                           alignItems="center"
// //                         >
// //                           <Box display="flex" paddingLeft="10px">
// //                             {!data?.is_published ? (
// //                               <TaskAltOutlinedIcon
// //                                 color="success"
// //                                 sx={{ fontSize: "21px", marginRight: "10px" }}
// //                               />
// //                             ) : (
// //                               <UnpublishedIcon
// //                                 color="error"
// //                                 sx={{ fontSize: "21px", marginRight: "10px" }}
// //                               />
// //                             )}
// //                           </Box>
// //                           <Box display="flex" alignItems="center">
// //                             <Button
// //                               onClick={() =>
// //                                 handleOpenPalioTopics(
// //                                   cls.id,
// //                                   subject.id,
// //                                   topic.id,
// //                                   cls.name,
// //                                   subject.name,
// //                                   topic.name,
// //                                   topic.subTopics.length
// //                                 )
// //                               }
// //                             >
// //                               <Typography
// //                                 textTransform="none"
// //                                 fontWeight="600"
// //                                 fontSize="14px"
// //                               >
// //                                 Open
// //                               </Typography>
// //                             </Button>
// //                             <Box display="flex">
// //                               <PopupState
// //                                 variant="popover"
// //                                 popupId="demo-popup-popover"
// //                               >
// //                                 {(popupState) => (
// //                                   <div>
// //                                     <Button
// //                                       sx={{
// //                                         minWidth: "40px",
// //                                         padding: "0px",
// //                                       }}
// //                                       {...bindTrigger(popupState)}
// //                                     >
// //                                       <MoreVertIcon color="primary" />
// //                                     </Button>
// //                                     <Popover
// //                                       {...bindPopover(popupState)}
// //                                       anchorOrigin={{
// //                                         vertical: "center",
// //                                         horizontal: "right",
// //                                       }}
// //                                       transformOrigin={{
// //                                         vertical: "top",
// //                                         horizontal: "left",
// //                                       }}
// //                                     >
// //                                       <Box
// //                                         display="flex"
// //                                         flexDirection="column"
// //                                         paddingX={1}
// //                                         paddingY={1}
// //                                         justifyContent="space-around"
// //                                       >
// //                                         <Button
// //                                           disabled={data.is_published === true}
// //                                           sx={{
// //                                             width: "100%",
// //                                             display: "flex",
// //                                             justifyContent: "flex-start",
// //                                           }}
// //                                         >
// //                                           <Typography
// //                                             textTransform="none"
// //                                             fontWeight="600"
// //                                           >
// //                                             Assign
// //                                           </Typography>
// //                                         </Button>
// //                                         <Divider />
// //                                         <Button
// //                                           disabled={data.is_published === false}
// //                                           sx={{
// //                                             width: "100%",
// //                                             display: "flex",
// //                                             justifyContent: "flex-start",
// //                                           }}
// //                                           onClick={() =>
// //                                             handleUnpublish(data, popupState)
// //                                           }
// //                                         >
// //                                           <Typography
// //                                             textTransform="none"
// //                                             fontWeight="600"
// //                                           >
// //                                             Unassign
// //                                           </Typography>
// //                                         </Button>
// //                                       </Box>
// //                                     </Popover>
// //                                   </div>
// //                                 )}
// //                               </PopupState>
// //                             </Box>
// //                           </Box>
// //                         </Box>
// //                       </Grid2>
// //                     </motion.div>
// //                   ))
// //                 ) : (
// //                   <Box width="100%" textAlign="center" marginY={3}>
// //                     <Typography
// //                       variant="h5"
// //                       color="text.primary"
// //                       fontWeight="600"
// //                     >
// //                       No topics
// //                     </Typography>
// //                   </Box>
// //                 )} */}

// //                   {topicsToRender.length > 0 ? (
// //                     topicsToRender.map((topic) => (
// //                       <motion.div
// //                         key={`subject-${topic.subject_id}-topic-${topic.topic_id}`}
// //                         variants={cardVariants}
// //                       >
// //                         <Grid2
// //                           key={`subject-${topic.subject_id}-topic-${topic.topic_id}`}
// //                           size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
// //                           sx={{
// //                             display: "flex",
// //                             flexDirection: "column",
// //                             boxShadow: 3,
// //                             backgroundColor: "#fff",
// //                             padding: "10px",
// //                             borderRadius: "12px",
// //                             gap: "10px",
// //                             width: {
// //                               xs: "430px",
// //                               sm: "550px",
// //                               md: "230px",
// //                             },
// //                             flexShrink: 0,
// //                             "&:hover": {
// //                               "& .open-button": {
// //                                 backgroundColor: `${theme.palette.primary.main}`,
// //                                 color: "white",
// //                               },
// //                               "& .card-name": {
// //                                 textOverflow: "unset",
// //                                 whiteSpace: "normal",
// //                               }
// //                             },
// //                           }}
// //                         >
// //                           {selectedSubName.includes("maths") ? (
// //                             <Box>
// //                               <img
// //                                 src={maths}
// //                                 alt="img"
// //                                 className={styled.course_image}
// //                                 style={{ borderRadius: "10px" }}
// //                               />
// //                             </Box>
// //                           ) : selectedSubName.includes("science") ? (
// //                             <Box>
// //                               <img
// //                                 src={science}
// //                                 alt="img"
// //                                 className={styled.course_image}
// //                                 style={{ borderRadius: "10px" }}
// //                               />
// //                             </Box>
// //                           ) : selectedSubName.includes("chemistry") ? (
// //                             <Box>
// //                               <img
// //                                 src={chemistry}
// //                                 alt="img"
// //                                 className={styled.course_image}
// //                                 style={{ borderRadius: "10px" }}
// //                               />
// //                             </Box>
// //                           ) : (
// //                             <Box
// //                               sx={{
// //                                 background: "#f5f5f5",
// //                                 display: "flex",
// //                                 justifyContent: "center",
// //                                 alignItems: "center",
// //                                 width: {
// //                                   xs: "400px",
// //                                   md: "210px",
// //                                 },
// //                                 height: {
// //                                   xs: "400px",
// //                                   md: "200px",
// //                                 },
// //                                 borderRadius: "20px",
// //                               }}
// //                             >
// //                               <Typography variant="body1" color="textDisabled">
// //                                 No Image
// //                               </Typography>
// //                             </Box>
// //                           )}
// //                           <Stack direction="column">
// //                             <Box
// //                               display="flex"
// //                               alignItems="start"
// //                               justifyContent="space-between"
// //                             >
// //                               <Typography
// //                                 fontSize="14px"
// //                                 className="card-name"
// //                                 sx={{
// //                                   fontWeight: "600",
// //                                   textOverflow: "ellipsis",
// //                                   whiteSpace: "nowrap",
// //                                   overflow: "hidden",
// //                                   display: "inline-block",
// //                                   width: "100%",
// //                                   // fontWeight: "600",
// //                                   // lineHeight: "1.5",
// //                                   // WebkitLineClamp: 1,
// //                                   // WebkitBoxOrient: "vertical",
// //                                   // maxHeight: "2.5em",
// //                                   // minHeight: "2.5em",
// //                                 }}
// //                               >
// //                                 {topic.name}
// //                               </Typography>
// //                             </Box>
// //                           </Stack>
// //                           <Box
// //                             display="flex"
// //                             width="100%"
// //                             justifyContent="space-between"
// //                             alignItems="center"
// //                           >
// //                             <Box display="flex" paddingLeft="10px">
// //                               {!data?.is_published ? (
// //                                 <TaskAltOutlinedIcon
// //                                   color="success"
// //                                   sx={{ fontSize: "21px", marginRight: "10px" }}
// //                                 />
// //                               ) : (
// //                                 <UnpublishedIcon
// //                                   color="error"
// //                                   sx={{ fontSize: "21px", marginRight: "10px" }}
// //                                 />
// //                               )}
// //                             </Box>
// //                             <Box display="flex" alignItems="center">
// //                               <Button
// //                                 // onClick={() =>
// //                                 //   handleOpenPalioTopics(
// //                                 //     cls.id,
// //                                 //     subject.id,
// //                                 //     topic.id,
// //                                 //     cls.name,
// //                                 //     subject.name,
// //                                 //     topic.name,
// //                                 //     topic.subTopics.length
// //                                 //   )
// //                                 // }
// //                                 className="open-button"
// //                                 sx={{
// //                                   borderRadius: "4px"
// //                                 }}
// //                                 onClick={() =>
// //                                   handleOpenPalioTopics(
// //                                     topic.topic_id,
// //                                     topic.name
// //                                   )
// //                                 }
// //                               >
// //                                 <Typography
// //                                   textTransform="none"
// //                                   fontWeight="600"
// //                                   fontSize="14px"
// //                                 >
// //                                   Open
// //                                 </Typography>
// //                               </Button>
// //                               <Box display="flex">
// //                                 <PopupState
// //                                   variant="popover"
// //                                   popupId="demo-popup-popover"
// //                                 >
// //                                   {(popupState) => (
// //                                     <div>
// //                                       <Button
// //                                         sx={{
// //                                           minWidth: "40px",
// //                                           padding: "0px",
// //                                         }}
// //                                         {...bindTrigger(popupState)}
// //                                       >
// //                                         <MoreVertIcon color="primary" />
// //                                       </Button>
// //                                       <Popover
// //                                         {...bindPopover(popupState)}
// //                                         anchorOrigin={{
// //                                           vertical: "center",
// //                                           horizontal: "right",
// //                                         }}
// //                                         transformOrigin={{
// //                                           vertical: "top",
// //                                           horizontal: "left",
// //                                         }}
// //                                       >
// //                                         <Box
// //                                           display="flex"
// //                                           flexDirection="column"
// //                                           paddingX={1}
// //                                           paddingY={1}
// //                                           justifyContent="space-around"
// //                                         >
// //                                           <Button
// //                                             disabled={data.is_published === true}
// //                                             sx={{
// //                                               width: "100%",
// //                                               display: "flex",
// //                                               justifyContent: "flex-start",
// //                                             }}
// //                                           >
// //                                             <Typography
// //                                               textTransform="none"
// //                                               fontWeight="600"
// //                                             >
// //                                               Assign
// //                                             </Typography>
// //                                           </Button>
// //                                           <Divider />
// //                                           <Button
// //                                             // disabled={data.is_published === false}
// //                                             sx={{
// //                                               width: "100%",
// //                                               display: "flex",
// //                                               justifyContent: "flex-start",
// //                                             }}
// //                                           // onClick={() =>
// //                                           //   handleUnpublish(data, popupState)
// //                                           // }
// //                                           >
// //                                             <Typography
// //                                               textTransform="none"
// //                                               fontWeight="600"
// //                                             >
// //                                               Unassign
// //                                             </Typography>
// //                                           </Button>
// //                                         </Box>
// //                                       </Popover>
// //                                     </div>
// //                                   )}
// //                                 </PopupState>
// //                               </Box>
// //                             </Box>
// //                           </Box>
// //                         </Grid2>
// //                       </motion.div>
// //                     ))
// //                   ) : (
// //                     <Box width="100%" textAlign="center">
// //                       <img src={no_file_found_svg} width="40%" height="auto" />
// //                       <Typography
// //                         variant="h5"
// //                         color="text.primary"
// //                         fontWeight="600"
// //                       >
// //                         Sorry, No Topics Found
// //                       </Typography>
// //                     </Box>
// //                   )}
// //                 </motion.div>
// //               </Grid2>
// //             )}
// //           </Box>
// //         )}
// //         {selectedSubTopicBtn && !selectedDeepSubTopicBtn && (
// //           <Box>
// //             {/* <Box paddingBottom="10px" display="flex" alignItems="center">
// //               <Button
// //                 onClick={() => handleSubTopicBack()}
// //                 variant="outlined"
// //                 sx={{ borderRadius: "10px", border: "2px solid" }}
// //               >
// //                 <Typography
// //                   component="div"
// //                   sx={{
// //                     textTransform: "none",
// //                     display: "flex",
// //                     alignItems: "center",
// //                   }}
// //                   fontSize="18px"
// //                 >
// //                   <ArrowBackIcon fontSize="small" sx={{ marginRight: "5px" }} />{" "}
// //                   Back
// //                 </Typography>
// //               </Button>
// //               <Typography textAlign="center">SubTopics</Typography>
// //             </Box> */}
// //             <Box paddingBottom="10px" display="flex" alignItems="center">
// //               <Button
// //                 style={{
// //                   display: "flex",
// //                   justifyContent: "flex-start",
// //                   paddingRight: "0px",
// //                   minWidth: "unset",
// //                   width: "40px",
// //                 }}
// //                 onClick={() => handleSubTopicBack()}
// //                 // variant="contained"
// //                 sx={{ borderRadius: "5px", paddingLeft: "0px" }}
// //               >
// //                 <Typography
// //                   component="div"
// //                   sx={{
// //                     textTransform: "none",
// //                     display: "flex",
// //                     alignItems: "center",
// //                   }}
// //                   fontSize="18px"
// //                 // color="primary"
// //                 >
// //                   {/* {" "} */}
// //                   {/* Back */}
// //                 </Typography>
// //                 <ArrowCircleLeftIcon
// //                   fontSize="large"
// //                   sx={{ padding: "0px" }}
// //                 // sx={{ marginRight: "5px" }}
// //                 />
// //               </Button>
// //               <Typography
// //                 variant="h5"
// //                 fontWeight="500"
// //                 textTransform="capitalize"
// //               >
// //                 {/* {selectedClsName || "Class"} -  */}
// //                 {selectedSubName || "Subject"} -{" "}
// //                 {selectedTopicName || "Topic"} - SubTopics{" "}
// //                 {/* {subTopicsCount ? `- ${subTopicsCount}` : ""} */}
// //               </Typography>
// //             </Box>
// //             {screenLoader ? (
// //               <Box height="90vh" display="flex" justifyContent="center" alignItems="center">
// //                 <CircularProgress color="primary" />
// //               </Box>
// //             ) : (
// //               <Grid2
// //                 container
// //                 spacing={3}
// //                 style={{
// //                   display: "flex",
// //                   alignItems: "center",
// //                   // padding: "10px",
// //                 }}
// //               >
// //                 <motion.div
// //                   variants={containerVariants}
// //                   initial="hidden"
// //                   animate="visible"
// //                   style={{
// //                     display: "flex",
// //                     flexWrap: "wrap",
// //                     gap: "16px",
// //                     width: "100%"
// //                   }}
// //                 >
// //                   {/* {subTopicsToRender.length > 0 ? (
// //                 subTopicsToRender.map(({ cls, subject, topic, subTopic }) => (
// //                   <Grid2
// //                     key={`${cls.id}-${subject.id}-${topic.id}-${subTopic.id}`}
// //                     size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
// //                     sx={{
// //                       boxShadow: 3,
// //                       backgroundColor: "#fff",
// //                       display: "flex",
// //                       flexDirection: "column",
// //                       padding: "10px",
// //                       borderRadius: "12px",
// //                       gap: "10px",
// //                       width: {
// //                         xs: "430px",
// //                         sm: "550px",
// //                         md: "230px",
// //                       },
// //                       flexShrink: 0,
// //                     }}
// //                   >
// //                     {subject.id === "math" ? (
// //                       <Box>
// //                         <img
// //                           src={maths}
// //                           alt="img"
// //                           className={styled.course_image}
// //                           style={{ borderRadius: "10px" }}
// //                         />
// //                       </Box>
// //                     ) : subject.id === "science" ? (
// //                       <Box>
// //                         <img
// //                           src={science}
// //                           alt="img"
// //                           className={styled.course_image}
// //                           style={{ borderRadius: "10px" }}
// //                         />
// //                       </Box>
// //                     ) : subject.id === "chemistry" ? (
// //                       <Box>
// //                         <img
// //                           src={chemistry}
// //                           alt="img"
// //                           className={styled.course_image}
// //                           style={{ borderRadius: "10px" }}
// //                         />
// //                       </Box>
// //                     ) : (
// //                       <Box
// //                         sx={{
// //                           background: "#f5f5f5",
// //                           display: "flex",
// //                           justifyContent: "center",
// //                           alignItems: "center",
// //                           width: {
// //                             xs: "400px",
// //                             md: "210px",
// //                           },
// //                           height: {
// //                             xs: "400px",
// //                             md: "200px",
// //                           },
// //                           borderRadius: "20px",
// //                         }}
// //                       >
// //                         <Box textAlign="center">
// //                           <Typography
// //                             variant="body1"
// //                             color="textDisabled"
// //                             sx={{ textAlign: "center" }}
// //                           >
// //                             No Image
// //                           </Typography>
// //                         </Box>
// //                       </Box>
// //                     )}

// //                     <Stack direction="column">
// //                       <Box
// //                         display="flex"
// //                         alignItems="start"
// //                         justifyContent="space-between"
// //                       >
// //                         <Typography
// //                           fontSize="14px"
// //                           sx={{
// //                             fontWeight: "600",
// //                             lineHeight: "1.5",
// //                             WebkitLineClamp: 1,
// //                             WebkitBoxOrient: "vertical",
// //                             maxHeight: "2.5em",
// //                             minHeight: "2.5em",
// //                           }}
// //                         >
// //                           {`${cls.name} - ${subject.name} - ${topic.name} - ${subTopic.name}`}
// //                           {subTopic.name}
// //                         </Typography>
// //                       </Box>
// //                     </Stack>

// //                     <Box
// //                       display="flex"
// //                       width="100%"
// //                       justifyContent="space-between"
// //                       alignItems="center"
// //                     >
// //                       <Box display="flex" paddingLeft="10px">
// //                         {!data?.is_published ? (
// //                           <TaskAltOutlinedIcon
// //                             color="success"
// //                             sx={{ fontSize: "21px", marginRight: "10px" }}
// //                           />
// //                         ) : (
// //                           <UnpublishedIcon
// //                             color="error"
// //                             sx={{ fontSize: "21px", marginRight: "10px" }}
// //                           />
// //                         )}
// //                       </Box>
// //                       <Box display="flex" alignItems="center">
// //                         <Button
// //                           onClick={() =>
// //                             handleOpenPalioSubTopics(
// //                               cls.id,
// //                               subject.id,
// //                               topic.id,
// //                               subTopic.id,
// //                               cls.name,
// //                               subject.name,
// //                               topic.name,
// //                               subTopic.name,
// //                               subTopic.deepSubTopics.length
// //                             )
// //                           }
// //                         >
// //                           <Typography
// //                             textTransform="none"
// //                             fontWeight="600"
// //                             fontSize="14px"
// //                           >
// //                             Open
// //                           </Typography>
// //                         </Button>
// //                         <Box display="flex">
// //                           <PopupState
// //                             variant="popover"
// //                             popupId="demo-popup-popover"
// //                           >
// //                             {(popupState) => (
// //                               <div>
// //                                 <Button
// //                                   sx={{
// //                                     minWidth: "40px",
// //                                     padding: "0px",
// //                                   }}
// //                                   {...bindTrigger(popupState)}
// //                                 >
// //                                   <MoreVertIcon color="primary" />
// //                                 </Button>
// //                                 <Popover
// //                                   {...bindPopover(popupState)}
// //                                   anchorOrigin={{
// //                                     vertical: "center",
// //                                     horizontal: "right",
// //                                   }}
// //                                   transformOrigin={{
// //                                     vertical: "top",
// //                                     horizontal: "left",
// //                                   }}
// //                                 >
// //                                   <Box
// //                                     display="flex"
// //                                     flexDirection="column"
// //                                     paddingX={1}
// //                                     paddingY={1}
// //                                     justifyContent="space-around"
// //                                   >
// //                                     <Button
// //                                       disabled={data.is_published === true}
// //                                       sx={{
// //                                         width: "100%",
// //                                         display: "flex",
// //                                         justifyContent: "flex-start",
// //                                       }}
// //                                       onClick={() =>
// //                                         handlePublish(data, popupState)
// //                                       }
// //                                     >
// //                                       <Typography
// //                                         textTransform="none"
// //                                         fontWeight="600"
// //                                       >
// //                                         Assign
// //                                       </Typography>
// //                                     </Button>
// //                                     <Divider />
// //                                     <Button
// //                                       disabled={data.is_published === false}
// //                                       sx={{
// //                                         width: "100%",
// //                                         display: "flex",
// //                                         justifyContent: "flex-start",
// //                                       }}
// //                                       onClick={() =>
// //                                         handleUnpublish(data, popupState)
// //                                       }
// //                                     >
// //                                       <Typography
// //                                         textTransform="none"
// //                                         fontWeight="600"
// //                                       >
// //                                         Unassign
// //                                       </Typography>
// //                                     </Button>
// //                                   </Box>
// //                                 </Popover>
// //                               </div>
// //                             )}
// //                           </PopupState>
// //                         </Box>
// //                       </Box>
// //                     </Box>
// //                   </Grid2>
// //                 ))
// //               ) : (
// //                 <Box width="100%" textAlign="center" mt={5}>
// //                   <Typography variant="h6" color="text.secondary">
// //                     No subtopics to show
// //                   </Typography>
// //                 </Box>
// //               )} */}
// //                   {subTopicsToRender.length > 0 ? (
// //                     subTopicsToRender.map((subTopic) => (
// //                       <motion.div key={`topic-${subTopic.topic_id}-subTopic-${subTopic.sub_topic_id}`}
// //                         variants={cardVariants}
// //                       // onMouseEnter={() => console.log(subTopic.sub_topic_id)}
// //                       >
// //                         <Grid2
// //                           key={`topic-${subTopic.topic_id}-subTopic-${subTopic.sub_topic_id}`}
// //                           size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
// //                           sx={{
// //                             boxShadow: 3,
// //                             backgroundColor: "#fff",
// //                             display: "flex",
// //                             flexDirection: "column",
// //                             padding: "10px",
// //                             borderRadius: "12px",
// //                             gap: "10px",
// //                             width: {
// //                               xs: "430px",
// //                               sm: "550px",
// //                               md: "230px",
// //                             },
// //                             "&:hover": {
// //                               "& .open-button": {
// //                                 backgroundColor: `${theme.palette.primary.main}`,
// //                                 color: "white",
// //                               },
// //                               "& .card-name": {
// //                                 textOverflow: "unset",
// //                                 whiteSpace: "normal",
// //                               }
// //                             },
// //                             // height: {
// //                             //   xs: "400px",
// //                             //   md: "350px",
// //                             // },
// //                             flexShrink: 0,
// //                           }}
// //                         >
// //                           {selectedSubName.includes("maths") ? (
// //                             <Box>
// //                               <img
// //                                 src={maths}
// //                                 alt="img"
// //                                 className={styled.course_image}
// //                                 style={{ borderRadius: "10px" }}
// //                               />
// //                             </Box>
// //                           ) : selectedSubName.includes("science") ? (
// //                             <Box>
// //                               <img
// //                                 src={science}
// //                                 alt="img"
// //                                 className={styled.course_image}
// //                                 style={{ borderRadius: "10px" }}
// //                               />
// //                             </Box>
// //                           ) : selectedSubName.includes("chemistry") ? (
// //                             <Box>
// //                               <img
// //                                 src={chemistry}
// //                                 alt="img"
// //                                 className={styled.course_image}
// //                                 style={{ borderRadius: "10px" }}
// //                               />
// //                             </Box>
// //                           ) : (
// //                             <Box
// //                               sx={{
// //                                 background: "#f5f5f5",
// //                                 display: "flex",
// //                                 justifyContent: "center",
// //                                 alignItems: "center",
// //                                 width: {
// //                                   xs: "400px",
// //                                   md: "210px",
// //                                 },
// //                                 height: {
// //                                   xs: "400px",
// //                                   md: "200px",
// //                                 },
// //                                 borderRadius: "20px",
// //                               }}
// //                             >
// //                               <Typography variant="body1" color="textDisabled">
// //                                 No Image
// //                               </Typography>
// //                             </Box>
// //                           )}
// //                           <Stack direction="column">
// //                             <Box
// //                               display="flex"
// //                               alignItems="start"
// //                               justifyContent="space-between"
// //                             >
// //                               <Typography
// //                                 fontSize="14px"
// //                                 className="card-name"
// //                                 sx={{
// //                                   fontWeight: "600",
// //                                   textOverflow: "ellipsis",
// //                                   whiteSpace: "nowrap",
// //                                   overflow: "hidden",
// //                                   display: "inline-block",
// //                                   width: "100%",
// //                                   // lineHeight: "1.4",
// //                                   // WebkitLineClamp: 1,
// //                                   // display: "-webkit-box",
// //                                   // WebkitBoxOrient: "vertical",
// //                                   // overflow: "hidden",
// //                                   // minHeight: "5em",
// //                                   // maxHeight: "4.5em",
// //                                 }}
// //                                 title={subTopic.name}
// //                               >
// //                                 {subTopic.name}
// //                               </Typography>
// //                             </Box>
// //                           </Stack>
// //                           <Box
// //                             display="flex"
// //                             width="100%"
// //                             justifyContent="flex-end"
// //                             alignItems="center"
// //                           >
// //                             {/* <Box display="flex" paddingLeft="10px">
// //                               {!data?.is_published ? (
// //                                 <TaskAltOutlinedIcon
// //                                   color="success"
// //                                   sx={{ fontSize: "21px", marginRight: "10px" }}
// //                                 />
// //                               ) : (
// //                                 <UnpublishedIcon
// //                                   color="error"
// //                                   sx={{ fontSize: "21px", marginRight: "10px" }}
// //                                 />
// //                               )}
// //                             </Box> */}
// //                             <Box display="flex" alignItems="center">
// //                               <Button
// //                                 className="open-button"
// //                                 // onClick={() =>
// //                                 //   handleOpenPalioSubTopics(
// //                                 //     cls.id,
// //                                 //     subject.id,
// //                                 //     topic.id,
// //                                 //     subTopic.id,
// //                                 //     cls.name,
// //                                 //     subject.name,
// //                                 //     topic.name,
// //                                 //     subTopic.name,
// //                                 //     subTopic.deepSubTopics.length
// //                                 //   )
// //                                 // }
// //                                 sx={{borderRadius:"4px"}}
// //                                 onClick={() => handleOpenPalioSubTopics(subTopic.sub_topic_id, subTopic.name)}
// //                               >
// //                                 <Typography
// //                                   textTransform="none"
// //                                   fontWeight="600"
// //                                   fontSize="14px"
// //                                 >
// //                                   Open
// //                                 </Typography>
// //                               </Button>
// //                               {/* <Box display="flex">
// //                                 <PopupState
// //                                   variant="popover"
// //                                   popupId="demo-popup-popover"
// //                                 >
// //                                   {(popupState) => (
// //                                     <div>
// //                                       <Button
// //                                         sx={{
// //                                           minWidth: "40px",
// //                                           padding: "0px",
// //                                         }}
// //                                         {...bindTrigger(popupState)}
// //                                       >
// //                                         <MoreVertIcon color="primary" />
// //                                       </Button>
// //                                       <Popover
// //                                         {...bindPopover(popupState)}
// //                                         anchorOrigin={{
// //                                           vertical: "center",
// //                                           horizontal: "right",
// //                                         }}
// //                                         transformOrigin={{
// //                                           vertical: "top",
// //                                           horizontal: "left",
// //                                         }}
// //                                       >
// //                                         <Box
// //                                           display="flex"
// //                                           flexDirection="column"
// //                                           paddingX={1}
// //                                           paddingY={1}
// //                                           justifyContent="space-around"
// //                                         >
// //                                           <Button
// //                                             disabled={data.is_published === true}
// //                                             sx={{
// //                                               width: "100%",
// //                                               display: "flex",
// //                                               justifyContent: "flex-start",
// //                                             }}
// //                                             onClick={() =>
// //                                               handlePublish(data, popupState)
// //                                             }
// //                                           >
// //                                             <Typography
// //                                               textTransform="none"
// //                                               fontWeight="600"
// //                                             >
// //                                               Assign
// //                                             </Typography>
// //                                           </Button>
// //                                           <Divider />
// //                                           <Button
// //                                             disabled={data.is_published === false}
// //                                             sx={{
// //                                               width: "100%",
// //                                               display: "flex",
// //                                               justifyContent: "flex-start",
// //                                             }}
// //                                             onClick={() =>
// //                                               handleUnpublish(data, popupState)
// //                                             }
// //                                           >
// //                                             <Typography
// //                                               textTransform="none"
// //                                               fontWeight="600"
// //                                             >
// //                                               Unassign
// //                                             </Typography>
// //                                           </Button>
// //                                         </Box>
// //                                       </Popover>
// //                                     </div>
// //                                   )}
// //                                 </PopupState>
// //                               </Box> */}
// //                             </Box>
// //                           </Box>
// //                         </Grid2>
// //                       </motion.div>
// //                     ))
// //                   ) : (
// //                     <Box width="100%" textAlign="center">
// //                       <img src={no_file_found_svg} width="40%" height="auto" />
// //                       <Typography
// //                         variant="h5"
// //                         color="text.primary"
// //                         fontWeight="600"
// //                       >
// //                         Sorry, no sub topics found
// //                       </Typography>
// //                     </Box>
// //                     // <Box width="100%" textAlign="center" mt={5}>
// //                     //   <Typography variant="h6" color="text.secondary">
// //                     //     No subtopics to show
// //                     //   </Typography>
// //                     // </Box>
// //                   )}
// //                 </motion.div>
// //               </Grid2>
// //             )}
// //           </Box>
// //         )}
// //         {selectedDeepSubTopicBtn && (
// //           <Box>
// //             <Box paddingBottom="10px" display="flex" alignItems="center">
// //               <Button
// //                 style={{
// //                   display: "flex",
// //                   justifyContent: "flex-start",
// //                   paddingRight: "0px",
// //                   minWidth: "unset",
// //                   width: "40px",
// //                 }}
// //                 onClick={() => handleDeepSubTopicBack()}
// //                 // variant="contained"
// //                 sx={{ borderRadius: "5px", paddingLeft: "0px" }}
// //               >
// //                 <Typography
// //                   component="div"
// //                   sx={{
// //                     textTransform: "none",
// //                     display: "flex",
// //                     alignItems: "center",
// //                   }}
// //                   fontSize="18px"
// //                 // color="primary"
// //                 >
// //                   {/* {" "} */}
// //                   {/* Back */}
// //                 </Typography>
// //                 <ArrowCircleLeftIcon
// //                   fontSize="large"
// //                   sx={{ padding: "0px" }}
// //                 // sx={{ marginRight: "5px" }}
// //                 />
// //               </Button>
// //               <Typography
// //                 variant="h5"
// //                 fontWeight="500"
// //                 textTransform="capitalize"
// //               >
// //                 {/* {selectedClsName || "Class"} -  */}
// //                 {selectedSubName || "Subject"} -{" "}
// //                 {selectedTopicName || "Topic"} -{" "}
// //                 {selectedSubtopicName || "SubTopic"} - DeepSubTopics{" "}
// //                 {/* {deepSubTopicCount ? `- ${deepSubTopicCount}` : ""} */}
// //               </Typography>
// //             </Box>
// //             {screenLoader ? (
// //               <Box height="90vh" display="flex" justifyContent="center" alignItems="center">
// //                 <CircularProgress color="primary" />
// //               </Box>
// //             ) : (
// //               <Grid2
// //                 container
// //                 spacing={3}
// //                 style={{
// //                   display: "flex",
// //                   alignItems: "center",
// //                 }}
// //               >
// //                 {/* {deepSubTopicsToRender.length > 0 ? (
// //                 deepSubTopicsToRender.map(
// //                   ({ cls, subject, topic, subTopic, deepSubTopic }) => (
// //                     <Grid2
// //                       key={`${cls.id}-${subject.id}-${topic.id}-${subTopic.id}-${deepSubTopic.id}`}
// //                       size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
// //                       sx={{
// //                         // border: "1px solid",
// //                         // borderColor: theme.palette.primary.main,
// //                         backgroundColor: "#fff",
// //                         boxShadow: 3,
// //                         display: "flex",
// //                         flexDirection: "column",
// //                         padding: "10px",
// //                         borderRadius: "12px",
// //                         gap: "10px",
// //                         width: {
// //                           xs: "430px",
// //                           sm: "550px",
// //                           md: "230px",
// //                         },
// //                         flexShrink: 0,
// //                       }}
// //                     >
// //                       {subject.id === "math" ? (
// //                         <Box>
// //                           <img
// //                             src={maths}
// //                             alt="img"
// //                             className={styled.course_image}
// //                             style={{ borderRadius: "10px" }}
// //                           />
// //                         </Box>
// //                       ) : subject.id === "science" ? (
// //                         <Box>
// //                           <img
// //                             src={science}
// //                             alt="img"
// //                             className={styled.course_image}
// //                             style={{ borderRadius: "10px" }}
// //                           />
// //                         </Box>
// //                       ) : subject.id === "chemistry" ? (
// //                         <Box>
// //                           <img
// //                             src={chemistry}
// //                             alt="img"
// //                             className={styled.course_image}
// //                             style={{ borderRadius: "10px" }}
// //                           />
// //                         </Box>
// //                       ) : (
// //                         <Box
// //                           sx={{
// //                             background: "#f5f5f5",
// //                             display: "flex",
// //                             justifyContent: "center",
// //                             alignItems: "center",
// //                             width: {
// //                               xs: "400px",
// //                               md: "210px",
// //                             },
// //                             height: {
// //                               xs: "400px",
// //                               md: "200px",
// //                             },
// //                             borderRadius: "20px",
// //                           }}
// //                         >
// //                           <Box textAlign="center">
// //                             <Typography
// //                               variant="body1"
// //                               color="textDisabled"
// //                               sx={{ textAlign: "center" }}
// //                             >
// //                               No Image
// //                             </Typography>
// //                           </Box>
// //                         </Box>
// //                       )}

// //                       <Stack direction="column">
// //                         <Box
// //                         >
// //                           <Typography
// //                             fontSize="14px"
// //                             sx={{
// //                               fontWeight: "600",
// //                               lineHeight: "1.5",
// //                               WebkitLineClamp: 1,
// //                               WebkitBoxOrient: "vertical",
// //                               maxHeight: "2.5em",
// //                               minHeight: "2.5em",
// //                             }}
// //                           >
// //                             {`${cls.name} - ${subject.name} - ${topic.name} - ${subTopic.name} - ${deepSubTopic.name}`}
// //                             {deepSubTopic.name}
// //                           </Typography>
// //                         </Box>
// //                       </Stack>

// //                       <Box
// //                         display="flex"
// //                         width="100%"
// //                         justifyContent="space-between"
// //                         alignItems="center"
// //                       >
// //                         <Box display="flex" paddingLeft="10px">
// //                           {!data?.is_published ? (
// //                             <TaskAltOutlinedIcon
// //                               color="success"
// //                               sx={{ fontSize: "21px", marginRight: "10px" }}
// //                             />
// //                           ) : (
// //                             <UnpublishedIcon
// //                               color="error"
// //                               sx={{ fontSize: "21px", marginRight: "10px" }}
// //                             />
// //                           )}
// //                         </Box>
// //                         <Box display="flex" alignItems="center">
// //                           <Button
// //                                      onClick={() =>
// //                                        handleOpenPalioSubject(
// //                                          cls.id,
// //                                          subject.id,
// //                                          topic.id,
// //                                          subTopic.id
// //                                        )
// //                                      }
// //                                    >
// //                                      <Typography
// //                                        textTransform="none"
// //                                        fontWeight="600"
// //                                        fontSize="14px"
// //                                      >
// //                                        Enable
// //                                      </Typography>
// //                                    </Button>
// //                           <Box display="flex">
// //                             <PopupState
// //                               variant="popover"
// //                               popupId="demo-popup-popover"
// //                             >
// //                               {(popupState) => (
// //                                 <div>
// //                                   <Button
// //                                     sx={{
// //                                       minWidth: "40px",
// //                                       paddingBottom: "3px",
// //                                     }}
// //                                     {...bindTrigger(popupState)}
// //                                   >
// //                                     <MoreVertIcon color="primary" />
// //                                   </Button>
// //                                   <Popover
// //                                     {...bindPopover(popupState)}
// //                                     anchorOrigin={{
// //                                       vertical: "center",
// //                                       horizontal: "right",
// //                                     }}
// //                                     transformOrigin={{
// //                                       vertical: "top",
// //                                       horizontal: "left",
// //                                     }}
// //                                   >
// //                                     <Box
// //                                       display="flex"
// //                                       flexDirection="column"
// //                                       paddingX={1}
// //                                       paddingY={1}
// //                                       justifyContent="space-around"
// //                                     >
// //                                       <Button
// //                                         sx={{
// //                                           width: "100%",
// //                                           display: "flex",
// //                                           justifyContent: "flex-start",
// //                                         }}
// //                                       >
// //                                         <Typography
// //                                           textTransform="none"
// //                                           fontWeight="600"
// //                                         >
// //                                           Assign
// //                                         </Typography>
// //                                       </Button>
// //                                       <Divider />
// //                                       <Button
// //                                         disabled={data.is_published === false}
// //                                         sx={{
// //                                           width: "100%",
// //                                           display: "flex",
// //                                           justifyContent: "flex-start",
// //                                         }}
// //                                         onClick={() =>
// //                                           handleUnpublish(data, popupState)
// //                                         }
// //                                       >
// //                                         <Typography
// //                                           textTransform="none"
// //                                           fontWeight="600"
// //                                         >
// //                                           Unassign
// //                                         </Typography>
// //                                       </Button>
// //                                     </Box>
// //                                   </Popover>
// //                                 </div>
// //                               )}
// //                             </PopupState>
// //                           </Box>
// //                         </Box>
// //                       </Box>
// //                     </Grid2>
// //                   )
// //                 )
// //               ) : (
// //                 <Box width="100%" textAlign="center" mt={5}>
// //                   <Typography variant="h6" color="text.secondary">
// //                     No subtopics to show
// //                   </Typography>
// //                 </Box>
// //               )} */}

// //                 <motion.div
// //                   variants={containerVariants}
// //                   initial="hidden"
// //                   animate="visible"
// //                   style={{
// //                     display: "flex",
// //                     flexWrap: "wrap",
// //                     gap: "16px",
// //                     width: "100%"
// //                   }}
// //                 >

// //                   {deepTopicsToRender.length > 0 ? (
// //                     deepTopicsToRender.map((deepTopic) => (
// //                       <motion.div
// //                         key={`subTopic-${deepTopic.sub_topic_id}-deepTopic-${deepTopic.deep_topic_id}`}
// //                         variants={cardVariants}
// //                       >
// //                         <Grid2
// //                           key={`subTopic-${deepTopic.sub_topic_id}-deepTopic-${deepTopic.deep_topic_id}`}
// //                           size={{ xs: 12, sm: 12, md: 3, lg: 3, xl: 3 }}
// //                           sx={{
// //                             boxShadow: 3,
// //                             backgroundColor: "#fff",
// //                             display: "flex",
// //                             flexDirection: "column",
// //                             padding: "10px",
// //                             borderRadius: "12px",
// //                             gap: "10px",
// //                             width: {
// //                               xs: "430px",
// //                               sm: "550px",
// //                               md: "230px",
// //                             },
// //                             "&:hover": {
// //                               "& .card-name": {
// //                                 textOverflow: "unset",
// //                                 whiteSpace: "normal",
// //                               }
// //                             },
// //                             // height: {
// //                             //   xs: "400px",
// //                             //   md: "350px",
// //                             // },
// //                             flexShrink: 0,
// //                           }}
// //                         >
// //                           {selectedSubName.includes("maths") ? (
// //                             <Box>
// //                               <img
// //                                 src={maths}
// //                                 alt="img"
// //                                 className={styled.course_image}
// //                                 style={{ borderRadius: "10px" }}
// //                               />
// //                             </Box>
// //                           ) : selectedSubName.includes("science") ? (
// //                             <Box>
// //                               <img
// //                                 src={science}
// //                                 alt="img"
// //                                 className={styled.course_image}
// //                                 style={{ borderRadius: "10px" }}
// //                               />
// //                             </Box>
// //                           ) : selectedSubName.includes("chemistry") ? (
// //                             <Box>
// //                               <img
// //                                 src={chemistry}
// //                                 alt="img"
// //                                 className={styled.course_image}
// //                                 style={{ borderRadius: "10px" }}
// //                               />
// //                             </Box>
// //                           ) : (
// //                             <Box
// //                               sx={{
// //                                 background: "#f5f5f5",
// //                                 display: "flex",
// //                                 justifyContent: "center",
// //                                 alignItems: "center",
// //                                 width: {
// //                                   xs: "400px",
// //                                   md: "210px",
// //                                 },
// //                                 height: {
// //                                   xs: "400px",
// //                                   md: "200px",
// //                                 },
// //                                 borderRadius: "20px",
// //                               }}
// //                             >
// //                               <Typography variant="body1" color="textDisabled">
// //                                 No Image
// //                               </Typography>
// //                             </Box>
// //                           )}
// //                           <Stack direction="column">
// //                             <Box
// //                               display="flex"
// //                               alignItems="start"
// //                               justifyContent="space-between"
// //                             >
// //                               <Typography
// //                                 fontSize="14px"
// //                                 className="card-name"
// //                                 sx={{
// //                                   fontWeight: "600",
// //                                   textOverflow: "ellipsis",
// //                                   whiteSpace: "nowrap",
// //                                   overflow: "hidden",
// //                                   display: "inline-block",
// //                                   width: "100%",
// //                                   // lineHeight: "1.4",
// //                                   // WebkitLineClamp: 1,
// //                                   // display: "-webkit-box",
// //                                   // WebkitBoxOrient: "vertical",
// //                                   // overflow: "hidden",
// //                                   // minHeight: "5em",
// //                                   // maxHeight: "4.5em",
// //                                 }}
// //                                 title={deepTopic.name}
// //                               >
// //                                 {deepTopic.name}
// //                               </Typography>
// //                             </Box>
// //                           </Stack>
// //                           <Box
// //                             display="flex"
// //                             width="100%"
// //                             justifyContent="space-between"
// //                             alignItems="center"
// //                           >
// //                             {/* <Box display="flex" paddingLeft="10px">
// //                               {!data?.is_published ? (
// //                                 <TaskAltOutlinedIcon
// //                                   color="success"
// //                                   sx={{ fontSize: "21px", marginRight: "10px" }}
// //                                 />
// //                               ) : (
// //                                 <UnpublishedIcon
// //                                   color="error"
// //                                   sx={{ fontSize: "21px", marginRight: "10px" }}
// //                                 />
// //                               )}
// //                             </Box> */}
// //                             {/* <Box display="flex" alignItems="center">
// //                               <Button
// //                               // onClick={() =>
// //                               //   handleOpenPalioSubTopics(
// //                               //     cls.id,
// //                               //     subject.id,
// //                               //     topic.id,
// //                               //     subTopic.id,
// //                               //     cls.name,
// //                               //     subject.name,
// //                               //     topic.name,
// //                               //     subTopic.name,
// //                               //     subTopic.deepSubTopics.length
// //                               //   )
// //                               // }
// //                               // onClick={() => handleOpenPalioSubTopics(subTopic.sub_topic_id, subTopic.name)}
// //                               >
// //                                 <Typography
// //                                   textTransform="none"
// //                                   fontWeight="600"
// //                                   fontSize="14px"
// //                                 >
// //                                   Open
// //                                 </Typography>
// //                               </Button>
// //                               <Box display="flex">
// //                                 <PopupState
// //                                   variant="popover"
// //                                   popupId="demo-popup-popover"
// //                                 >
// //                                   {(popupState) => (
// //                                     <div>
// //                                       <Button
// //                                         sx={{
// //                                           minWidth: "40px",
// //                                           padding: "0px",
// //                                         }}
// //                                         {...bindTrigger(popupState)}
// //                                       >
// //                                         <MoreVertIcon color="primary" />
// //                                       </Button>
// //                                       <Popover
// //                                         {...bindPopover(popupState)}
// //                                         anchorOrigin={{
// //                                           vertical: "center",
// //                                           horizontal: "right",
// //                                         }}
// //                                         transformOrigin={{
// //                                           vertical: "top",
// //                                           horizontal: "left",
// //                                         }}
// //                                       >
// //                                         <Box
// //                                           display="flex"
// //                                           flexDirection="column"
// //                                           paddingX={1}
// //                                           paddingY={1}
// //                                           justifyContent="space-around"
// //                                         >
// //                                           <Button
// //                                             disabled={data.is_published === true}
// //                                             sx={{
// //                                               width: "100%",
// //                                               display: "flex",
// //                                               justifyContent: "flex-start",
// //                                             }}
// //                                             onClick={() =>
// //                                               handlePublish(data, popupState)
// //                                             }
// //                                           >
// //                                             <Typography
// //                                               textTransform="none"
// //                                               fontWeight="600"
// //                                             >
// //                                               Assign
// //                                             </Typography>
// //                                           </Button>
// //                                           <Divider />
// //                                           <Button
// //                                             disabled={data.is_published === false}
// //                                             sx={{
// //                                               width: "100%",
// //                                               display: "flex",
// //                                               justifyContent: "flex-start",
// //                                             }}
// //                                             onClick={() =>
// //                                               handleUnpublish(data, popupState)
// //                                             }
// //                                           >
// //                                             <Typography
// //                                               textTransform="none"
// //                                               fontWeight="600"
// //                                             >
// //                                               Unassign
// //                                             </Typography>
// //                                           </Button>
// //                                         </Box>
// //                                       </Popover>
// //                                     </div>
// //                                   )}
// //                                 </PopupState>
// //                               </Box>
// //                             </Box> */}
// //                           </Box>
// //                         </Grid2>
// //                       </motion.div>
// //                     ))
// //                   ) : (
// //                     <Box width="100%" textAlign="center">
// //                       <img
// //                         src={no_file_found_svg}
// //                         alt="No_file_image" width="40%" height="auto" />
// //                       <Typography
// //                         variant="h5"
// //                         color="text.primary"
// //                         fontWeight="600"
// //                       >
// //                         Sorry, no deep topics found
// //                       </Typography>
// //                     </Box>
// //                   )}
// //                 </motion.div>
// //               </Grid2>
// //             )}
// //           </Box>
// //         )}


// ///////////////////////////////////////////////////////


// import React, { useState, useEffect } from "react";
// import {
//   Box,
//   Typography,
//   List,
//   ListItemIcon,
//   ListItemButton,
//   ListItemText,
//   Button,
//   CircularProgress,
//   Backdrop,
//   InputAdornment,
//   TextField,
//   Drawer,
//   IconButton,
//   useMediaQuery,
//   useTheme,
// } from "@mui/material";
// // import HeaderComponent from "../../component/header/HeaderComponent";
// import styled1 from "./PalioStdViewPage.module.css";
// // import FooterComponent from "../../component/footer/FooterComponent";
// import { styled } from "@mui/material/styles";
// import ArrowForwardIosSharpIcon from "@mui/icons-material/ArrowForwardIosSharp";
// import MuiAccordion from "@mui/material/Accordion";
// import MuiAccordionSummary, {
//   accordionSummaryClasses,
// } from "@mui/material/AccordionSummary";
// import MuiAccordionDetails from "@mui/material/AccordionDetails";
// // import CourseVideoPage from "../coursesPage/CourseVideoPage";
// // import CoursePdfPage from "./CoursePdfPage";
// import { useParams, useLocation, useNavigate } from "react-router-dom";
// // import { getCourseApi } from "../../service/services/moduleApi";
// import CheckIcon from "@mui/icons-material/Check";
// import CheckCircleIcon from "@mui/icons-material/CheckCircle";
// // import {
// //   updateAssignmentViewed,
// //   updateSubTopicProgressApi,
// //   updateAssignmentProgress,
// //   updateTopicProgressApi,
// // } from "../../service/services/moduleApi";
// import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
// import MenuIcon from "@mui/icons-material/Menu";
// import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";

// const Accordion = styled((props) => (
//   <MuiAccordion disableGutters elevation={0} square {...props} />
// ))(({ theme }) => ({
//   "&:not(:last-child)": {
//     borderBottom: `1px solid ${theme.palette.divider}`,
//   },
//   "&::before": {
//     display: "none",
//   },
// }));

// const AccordionSummary = styled((props) => (
//   <MuiAccordionSummary
//     expandIcon={<ArrowForwardIosSharpIcon sx={{ fontSize: "0.9rem" }} />}
//     {...props}
//   />
// ))(({ theme }) => ({
//   flexDirection: "row-reverse",
//   [`& .${accordionSummaryClasses.expandIconWrapper}.${accordionSummaryClasses.expanded}`]:
//     {
//       transform: "rotate(90deg)",
//     },
//   [`& .${accordionSummaryClasses.content}`]: {
//     marginLeft: theme.spacing(1),
//   },
// }));

// const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({}));

// const PalioStdViewPage = () => {
//   const theme = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down("md"));
//   const [drawerOpen, setDrawerOpen] = useState(false);
//   const [expanded, setExpanded] = useState(null);
//   const [courseData, setCourseData] = useState([]);
//   const [selectedTabItem, setSelectedTabItem] = useState("");
//   const [completedSubtopics, setCompletedSubtopics] = useState([]);
//   const [completedTopics, setCompletedTopics] = useState([]);
//   const [selectedTopicId, setSelectedTopicId] = useState("");
//   const [completedAssignments, setCompletedAssignments] = useState([]);
//   const [completedQuiz, setCompletedQuiz] = useState([]);
//   const [selectedQuizTopic, setSelectedQuizTopic] = useState("");
//   const [selectedAssignmentTopic, setSelectedAssignmentTopic] = useState("");
//   const [adminPage, setAdminPage] = useState(false);
//   //   const location = useLocation().state;
//   //   let { topicId, subTopicId } = useLocation().state || {};
//   const [assignmentProgress, setAssignmentProgress] = useState(false);
//   const { id: courseId } = useParams();
//   const navigate = useNavigate();
//   //   const [selectTopic, setSelectTopic] = useState("");

//   const [deepSubTopicName, setDeepSubTopicName] = useState("");

//   //   const { topic } = useParams();
//   //   const location = useLocation();
//   // const { classId, subjectId, topicId } = useLocation().state || {};

//   // console.log(classId, subjectId, topicId);

//   //   useEffect(() => {
//   //     const selectedTopic = data.classes[0]?.subjects[0]?.topics[0];
//   //     const firstSubTopic = selectedTopic?.subTopics[0];
//   //     const firstDeepSubTopic = firstSubTopic?.deepSubTopics[0];
//   //     // setSelectTopic(selectedTopic);
//   //     console.log(selectedTopic, "selectedTopic");
//   //     console.log(firstSubTopic, "firstSubTopic");
//   //     console.log(firstDeepSubTopic, "firstDeepSubTopic");

//   //     if (firstSubTopic && firstDeepSubTopic) {
//   //       setExpanded(firstSubTopic.id);
//   //       setSelectedTabItem(firstDeepSubTopic);
//   //       setDeepSubTopicName(firstDeepSubTopic.id);
//   //     }
//   //   }, []);

//   //   useEffect(() => {
//   //     const topicFromRoute = topic;
//   //     let selectedTopic = null;

//   //     // Search all classes/subjects/topics to match topicId
//   //     for (const cls of data.classes) {
//   //       for (const subj of cls.subjects) {
//   //         selectedTopic = subj.topics.find((t) => t.id === topicFromRoute);
//   //         if (selectedTopic) break;
//   //       }
//   //       if (selectedTopic) break;
//   //     }

//   //     if (selectedTopic) {
//   //       setCourseData(selectedTopic); // topic with subTopics
//   //       const firstSubTopic = selectedTopic.subTopics?.[0];
//   //       const firstDeepSubTopic = firstSubTopic?.deepSubTopics?.[0];

//   //       if (firstSubTopic && firstDeepSubTopic) {
//   //         setExpanded(firstSubTopic.id);
//   //         setSelectedTabItem(firstDeepSubTopic);
//   //       }
//   //     }
//   //   }, [topic]);

//   useEffect(() => {
//     // if (!classId || !subjectId || !topicId) return;

//     // Find the selected topic using all 3 keys
//     const selectedClass = data.classes.find((cls) => cls.id === classId);
//     const selectedSubject = selectedClass?.subjects?.find(
//       (subj) => subj.id === subjectId
//     );
//     const selectedTopic = selectedSubject?.topics?.find(
//       (topic) => topic.id === topicId
//     );

//     if (selectedTopic) {
//       setCourseData(selectedTopic); // topic with subTopics
//       const firstSubTopic = selectedTopic.subTopics?.[0];
//       const firstDeepSubTopic = firstSubTopic?.deepSubTopics?.[0];

//       if (firstSubTopic && firstDeepSubTopic) {
//         setExpanded(firstSubTopic.id);
//         setSelectedTabItem(firstDeepSubTopic);
//       }
//     }
//   }, [classId, subjectId, topicId]);

//   //   console.log(topic);

//   //   const handleChange = (panel) => (event, isExpanded) => {
//   //     setExpanded(isExpanded ? panel : null);
//   //   };

//   //   const handleListItemClick = (deepSubTopic, parentSubTopic) => {
//   //     setSelectedTabItem(deepSubTopic);
//   //   };

//   //   const handleChange = (panel) => (event, isExpanded) => {
//   //     setExpanded(isExpanded ? panel : null);
//   //   };

//   //   const handleListItemClick = (deepSubTopic, parentSubTopic) => {
//   //     setSelectedTabItem(deepSubTopic);
//   //     setDeepSubTopicName(deepSubTopic.name);
//   //   };

//   const handleChange = (panel) => (event, isExpanded) => {
//     setExpanded(isExpanded ? panel : null);
//   };

//   const handleListItemClick = (deepSubTopic, subTopic) => {
//     setSelectedTabItem(deepSubTopic);
//     setDeepSubTopicName(deepSubTopic.id);
//   };

//   const handleTopicButton = () => {
//     // navigate("/student/dashboard", {
//     //   state: {
//     //     topicId: "topic-1",
//     //   },
//     // });
//     navigate("/student/dashboard", {
//       state: {
//         topic_id: topicId,
//         class_id: classId,
//         subject_id: subjectId,
//       },
//     });
//   };

//   const getUserName = localStorage.getItem("userName");

//   //   const renderContentList = () => (
//   //     <List component="nav" className={styled1.dashboard_main_menu_container}>
//   //       {courseData &&
//   //         courseData.topic &&
//   //         courseData.topic.map((eachTopic) => (
//   //           <Accordion
//   //             expanded={expanded === eachTopic.topic_id}
//   //             onChange={handleChange(eachTopic.topic_id)}
//   //             key={eachTopic.topic_id}
//   //           >
//   //             <AccordionSummary
//   //               aria-controls="panel1d-content"
//   //               id={eachTopic.topic_id}
//   //             >
//   //               <Box
//   //                 sx={{
//   //                   display: "flex",
//   //                   width: "100%",
//   //                   justifyContent: "space-between",
//   //                   alignItems: "center",
//   //                 }}
//   //               >
//   //                 <Box>
//   //                   <Box>
//   //                     <Typography
//   //                       fontWeight="500"
//   //                       sx={{
//   //                         // textOverflow: "ellipsis",
//   //                         // whiteSpace: "nowrap",
//   //                         // overflow: "hidden",
//   //                         // display: "inline-block",
//   //                         width: "120%",
//   //                       }}
//   //                       title={eachTopic.topic_title}
//   //                     >
//   //                       {eachTopic.topic_title}
//   //                     </Typography>
//   //                   </Box>
//   //                   {eachTopic.totalTime > 0 && (
//   //                     <Box display="flex" alignItems="center" marginTop="5px">
//   //                       <AccessTimeOutlinedIcon
//   //                         color="primary"
//   //                         fontSize="small"
//   //                         sx={{ marginRight: "6px" }}
//   //                       />
//   //                       <Typography variant="body2">
//   //                         {eachTopic.totalTime} min
//   //                       </Typography>
//   //                     </Box>
//   //                   )}
//   //                 </Box>
//   //                 {!adminPage && (
//   //                   <Box>
//   //                     <ListItemIcon
//   //                       sx={{
//   //                         display: "flex",
//   //                         justifyContent: "flex-end",
//   //                       }}
//   //                     >
//   //                       {(eachTopic?.is_viewed ||
//   //                         completedTopics.includes(eachTopic?.topic_id)) && (
//   //                         <CheckCircleIcon color="success" />
//   //                       )}
//   //                     </ListItemIcon>
//   //                   </Box>
//   //                 )}
//   //               </Box>
//   //             </AccordionSummary>
//   //             <AccordionDetails>
//   //               {eachTopic.subTopic.map((eachSubTopic) => (
//   //                 <ListItemButton
//   //                   key={eachSubTopic.sub_topic_id}
//   //                   selected={
//   //                     selectedTabItem?.sub_topic_id === eachSubTopic.sub_topic_id
//   //                   }
//   //                   onClick={() => handleListItemClick(eachSubTopic, eachTopic)}
//   //                   sx={{
//   //                     borderRadius: "8px",
//   //                     display: "flex",
//   //                     justifyContent: "space-between",
//   //                     // width:"10%",
//   //                   }}
//   //                 >
//   //                   <Box>
//   //                     <ListItemText>
//   //                       <Typography
//   //                         fontWeight={
//   //                           eachSubTopic.sub_topic_id ===
//   //                           selectedTabItem?.sub_topic_id
//   //                             ? "600"
//   //                             : "400"
//   //                         }
//   //                         color={
//   //                           eachSubTopic.sub_topic_id ===
//   //                           selectedTabItem?.sub_topic_id
//   //                             ? "primary"
//   //                             : ""
//   //                         }
//   //                         sx={{
//   //                           // textOverflow: "ellipsis",
//   //                           // whiteSpace: "nowrap",
//   //                           // overflow: "hidden",
//   //                           // display: "inline-block",
//   //                           width: "120%",
//   //                         }}
//   //                         title={eachSubTopic.sub_topic_title}
//   //                       >
//   //                         {eachSubTopic.sub_topic_title}
//   //                       </Typography>
//   //                     </ListItemText>
//   //                     {eachSubTopic?.time === undefined ? (
//   //                       ""
//   //                     ) : eachSubTopic?.time === 0 ? (
//   //                       ""
//   //                     ) : (
//   //                       <Box display="flex" alignItems="center">
//   //                         <ListItemIcon sx={{ minWidth: "30px" }}>
//   //                           <AccessTimeOutlinedIcon
//   //                             color="primary"
//   //                             fontSize="small"
//   //                             sx={{ paddingRight: "0px" }}
//   //                           />
//   //                         </ListItemIcon>
//   //                         <ListItemText>
//   //                           <Typography variant="body2">
//   //                             {eachSubTopic?.time} min
//   //                           </Typography>
//   //                         </ListItemText>
//   //                       </Box>
//   //                     )}
//   //                   </Box>
//   //                 </ListItemButton>
//   //               ))}
//   //             </AccordionDetails>
//   //           </Accordion>
//   //         ))}
//   //     </List>
//   //   );

//   //   const renderContentList = () => (
//   //     <List component="nav" className={styled1.dashboard_main_menu_container}>
//   //       {data.classes.map((eachClass) => (
//   //         <Box key={eachClass.id}>
//   //           <Typography variant="h6" sx={{ padding: "10px 16px" }}>
//   //             {eachClass.name}
//   //           </Typography>
//   //           {eachClass.subjects.map((eachSubject) => (
//   //             <Box key={eachSubject.id} sx={{ paddingX: 2 }}>
//   //               <Typography
//   //                 variant="subtitle1"
//   //                 sx={{ paddingY: 1, fontWeight: 600 }}
//   //               >
//   //                 {eachSubject.name}
//   //               </Typography>
//   //               {eachSubject.topics?.map((eachTopic) => (
//   //                 <Accordion
//   //                   expanded={expanded === eachTopic.id}
//   //                   onChange={handleChange(eachTopic.id)}
//   //                   key={eachTopic.id}
//   //                 >
//   //                   <AccordionSummary>
//   //                     <Typography>{eachTopic.name}</Typography>
//   //                   </AccordionSummary>
//   //                   <AccordionDetails>
//   //                     {eachTopic.subTopics?.map((eachSubTopic) => (
//   //                       <Accordion
//   //                         key={eachSubTopic.id}
//   //                         expanded={expanded === eachSubTopic.id}
//   //                         onChange={handleChange(eachSubTopic.id)}
//   //                         sx={{ ml: 2 }}
//   //                       >
//   //                         <AccordionSummary>
//   //                           <Typography>{eachSubTopic.name}</Typography>
//   //                         </AccordionSummary>
//   //                         <AccordionDetails>
//   //                           <List disablePadding>
//   //                             {eachSubTopic.deepSubTopics?.map(
//   //                               (eachDeepSubTopic) => (
//   //                                 <ListItemButton
//   //                                   key={eachDeepSubTopic.id}
//   //                                   onClick={() =>
//   //                                     handleListItemClick(
//   //                                       eachDeepSubTopic,
//   //                                       eachSubTopic
//   //                                     )
//   //                                   }
//   //                                   selected={
//   //                                     selectedTabItem?.id === eachDeepSubTopic.id
//   //                                   }
//   //                                 >
//   //                                   <ListItemText
//   //                                     primary={eachDeepSubTopic.name}
//   //                                     sx={{ pl: 1 }}
//   //                                   />
//   //                                 </ListItemButton>
//   //                               )
//   //                             )}
//   //                           </List>
//   //                         </AccordionDetails>
//   //                       </Accordion>
//   //                     ))}
//   //                   </AccordionDetails>
//   //                 </Accordion>
//   //               ))}
//   //             </Box>
//   //           ))}
//   //         </Box>
//   //       ))}
//   //     </List>
//   //   );

//   //   const renderContentList = () => (
//   //     <List component="nav" className={styled1.dashboard_main_menu_container}>
//   //       {data.classes.map((eachClass) =>
//   //         eachClass.subjects.map((eachSubject) =>
//   //           eachSubject.topics.map((eachTopic) =>
//   //             eachTopic.subTopics.map((eachSubTopic) => (
//   //               <Accordion
//   //                 key={eachSubTopic.id}
//   //                 expanded={expanded === eachSubTopic.id}
//   //                 onChange={handleChange(eachSubTopic.id)}
//   //               >
//   //                 <AccordionSummary>
//   //                   <Typography>{eachSubTopic.name}</Typography>
//   //                 </AccordionSummary>
//   //                 <AccordionDetails>
//   //                   <List disablePadding>
//   //                     {eachSubTopic.deepSubTopics?.map((eachDeep) => (
//   //                       <ListItemButton
//   //                         //                    main: "#4a90e2",
//   //                         //   light: "#ffc59d",
//   //                         sx={{ backgroundColor: "", color: "#4a90e2" }}
//   //                         key={eachDeep.id}
//   //                         onClick={() =>
//   //                           handleListItemClick(eachDeep, eachSubTopic)
//   //                         }
//   //                         selected={selectedTabItem?.id === eachDeep.id}
//   //                       >
//   //                         <ListItemText primary={eachDeep.name} sx={{ pl: 1 }} />
//   //                       </ListItemButton>
//   //                     ))}
//   //                   </List>
//   //                 </AccordionDetails>
//   //               </Accordion>
//   //             ))
//   //           )
//   //         )
//   //       )}
//   //     </List>
//   //   );

//   //   const renderContentList = () => {
//   //     // pick the first topic from data
//   //     const selectedTopic = data.classes[0]?.subjects[0]?.topics[0];

//   //     if (!selectedTopic) return <Typography>No data available</Typography>;

//   //     return (
//   //       <Box>
//   //         {/* Topic Name at Top */}
//   //         <Box
//   //           sx={{ borderBottom: "1px solid #aaa" }}
//   //           display="flex"
//   //           justifyContent="center"
//   //         >
//   //           {/* <Typography variant="h6" textAlign="center" marginY="6px" fontWeight={600}>
//   //             {selectedTopic.name}
//   //           </Typography> */}
//   //           <Button
//   //             onClick={handleTopicButton}
//   //             size="large"
//   //             variant="contained"
//   //             sx={{ marginY: "6px", borderRadius: "6px" }}
//   //           >
//   //             {selectedTopic.name || "Topic"}
//   //           </Button>
//   //         </Box>

//   //         <List component="nav" className={styled1.dashboard_main_menu_container}>
//   //           {selectedTopic.subTopics.map((eachSubTopic) => (
//   //             <Accordion
//   //               key={eachSubTopic.id}
//   //               expanded={expanded === eachSubTopic.id}
//   //               onChange={handleChange(eachSubTopic.id)}
//   //             >
//   //               <AccordionSummary>
//   //                 <Typography>{eachSubTopic.name}</Typography>
//   //               </AccordionSummary>
//   //               <AccordionDetails>
//   //                 <List disablePadding>
//   //                   {eachSubTopic.deepSubTopics?.map((eachDeep) => (
//   //                     <ListItemButton
//   //                       key={eachDeep.id}
//   //                       onClick={() =>
//   //                         handleListItemClick(eachDeep, eachSubTopic)
//   //                       }
//   //                       selected={selectedTabItem?.id === eachDeep.id}
//   //                     >
//   //                       <ListItemText primary={eachDeep.name} />
//   //                     </ListItemButton>
//   //                   ))}
//   //                 </List>
//   //               </AccordionDetails>
//   //             </Accordion>
//   //           ))}
//   //         </List>
//   //       </Box>
//   //     );
//   //   };

//   const renderContentList = () => {
//     if (!courseData?.name) return <Typography>No topic data found.</Typography>;

//     return (
//       <Box>
//         {/* Topic Name */}
//         {/* <Typography variant="h6" fontWeight={600} mb={2}>
//           {courseData.name}
//         </Typography> */}

//         <Box
//           sx={{ borderBottom: "1px solid #aaa" }}
//           display="flex"
//           justifyContent="center"
//         >
//           {/* <Typography variant="h6" textAlign="center" marginY="6px" fontWeight={600}>
//               {selectedTopic.name}
//             </Typography> */}
//           <Button
//             onClick={handleTopicButton}
//             size="large"
//             variant="contained"
//             sx={{ marginY: "6px", borderRadius: "6px" }}
//           >
//             {courseData.name || "Topic"}
//           </Button>
//         </Box>

//         <List>
//           {courseData.subTopics.map((subTopic) => (
//             <Accordion
//               key={subTopic.id}
//               expanded={expanded === subTopic.id}
//               onChange={handleChange(subTopic.id)}
//             >
//               <AccordionSummary>
//                 <Typography>{subTopic.name}</Typography>
//               </AccordionSummary>
//               <AccordionDetails>
//                 <List disablePadding>
//                   {subTopic.deepSubTopics?.map((deep) => (
//                     <ListItemButton
//                       key={deep.id}
//                       selected={selectedTabItem?.id === deep.id}
//                       onClick={() => handleListItemClick(deep, subTopic)}
//                     >
//                       <ListItemText primary={deep.name} />
//                     </ListItemButton>
//                   ))}
//                 </List>
//               </AccordionDetails>
//             </Accordion>
//           ))}
//         </List>
//       </Box>
//     );
//   };

//   return (
//     <>
//       <Box
//         sx={{
//           display: "flex",
//           justifyContent: "center",
//         }}
//       >
//         <Box
//           display="flex"
//           justifyContent="space-between"
//           sx={{
//             width: { xs: "100%", sm: "100%", md: "98%", lg: "98%", xl: "98%" },
//             paddingX: "10px",
//           }}
//         >
//           <Box
//             width={!adminPage ? "100%" : "auto"}
//             display="flex"
//             gap={2}
//             justifyContent={isMobile ? "space-between" : "left"}
//             alignItems="center"
//           >
//             <Box>
//               {isMobile && (
//                 <Button
//                   variant="outlined"
//                   onClick={() => setDrawerOpen(true)}
//                   sx={{ padding: 0, borderRadius: "5px" }}
//                 >
//                   <MenuIcon fontSize="large" />
//                 </Button>
//               )}
//             </Box>
//             {/* <Box>
//               <Button
//                 variant="contained"
//                 onClick={() => handleBackButton()}
//                 startIcon={<ArrowBackOutlinedIcon fontSize="medium" />}
//                 sx={{
//                   fontWeight: "600",
//                   fontSize: "18px",
//                   textTransform: "none",
//                   borderRadius: "5px",
//                 }}
//               >
//                 Back
//               </Button>
//             </Box> */}
//           </Box>
//         </Box>
//       </Box>
//       {/* {isMobile && (
//         <Button  variant="outlined" onClick={() => setDrawerOpen(true)} sx={{ padding: 0, borderRadius:"5px" }}>
//           <MenuIcon fontSize="large" />
//         </Button>
//       )} */}
//       <div className={styled1.dashboard_main_conatiner}>
//         <Box
//           sx={{
//             width: { xs: "100%", sm: "100%", md: "98%", lg: "98%", xl: "98%" },
//             display: "grid",
//             gridTemplateColumns: {
//               md: "1fr 3fr",
//               xl: "1.2fr 5fr",
//             },
//             gap: "20px",
//           }}
//         >
//           {/* Mobile Drawer */}
//           {isMobile && (
//             <Drawer
//               anchor="left"
//               open={drawerOpen}
//               onClose={() => setDrawerOpen(false)}
//               sx={{
//                 "& .MuiDrawer-paper": {
//                   width: "80%",
//                   maxWidth: "300px",
//                   padding: "10px",
//                 },
//               }}
//             >
//               {renderContentList()}
//             </Drawer>
//           )}

//           {/* Desktop Accordion */}
//           {!isMobile && (
//             <Box
//               className={styled1.dashboard_menu_conatiner}
//               sx={{
//                 display: "flex",
//                 flexDirection: "column",
//                 // maxHeight: "90vh",
//                 // overflowY: "scroll",
//               }}
//             >
//               {renderContentList()}
//             </Box>
//           )}

//           <Box
//             sx={{
//               display: "flex",
//               flexDirection: "column",
//               gap: "20px",
//             }}
//           >
//             {/* {!selectedTabItem && (
//               <Box paddingTop="20px">
//                 <Box
//                   sx={{
//                     backgroundColor: "#fff",
//                     boxShadow: 2,
//                     borderRadius: "6px",
//                   }}
//                   padding="20px"
//                 >
//                   <Typography variant="h5" fontWeight="500">
//                     Hello, {getUserName || "Student"}
//                   </Typography>
//                   <Box>
//                     <ul
//                       style={{
//                         lineHeight: "30px",
//                         margin: "8px 0px",
//                         fontSize: "18px",
//                         fontWeight: "400",
//                         color: "#4f4f4f",
//                         listStyleType: "lower-alpha",
//                       }}
//                     >
//                       <li>Please select the subtopic first</li>
//                       <li>Choose the deeptopic</li>
//                       <li>Start your practice module</li>
//                     </ul>
//                   </Box>
//                 </Box>
//               </Box>
//             )} */}
//             {selectedTabItem && <Box>{deepSubTopicName}</Box>}
//           </Box>
//         </Box>
//       </div>
//       {/* <FooterComponent /> */}
//     </>
//   );
// };

// export default PalioStdViewPage;
// ////////////////////////////////////////////////////////////////////////////////////////////////// test 1////
// import React, { useState, useEffect } from "react";
// import {
//   Box,
//   Typography,
//   List,
//   ListItemIcon,
//   ListItemButton,
//   ListItemText,
//   Button,
//   CircularProgress,
//   Backdrop,
//   InputAdornment,
//   TextField,
//   Drawer,
//   IconButton,
//   useMediaQuery,
//   useTheme,
// } from "@mui/material";
// // import HeaderComponent from "../../component/header/HeaderComponent";
// import styled1 from "./PalioStdViewPage.module.css";
// // import FooterComponent from "../../component/footer/FooterComponent";
// import { styled } from "@mui/material/styles";
// import ArrowForwardIosSharpIcon from "@mui/icons-material/ArrowForwardIosSharp";
// import MuiAccordion from "@mui/material/Accordion";
// import MuiAccordionSummary, {
//   accordionSummaryClasses,
// } from "@mui/material/AccordionSummary";
// import MuiAccordionDetails from "@mui/material/AccordionDetails";
// // import CourseVideoPage from "../coursesPage/CourseVideoPage";
// // import CoursePdfPage from "./CoursePdfPage";
// import { useParams, useLocation, useNavigate } from "react-router-dom";
// // import { getCourseApi } from "../../service/services/moduleApi";
// import CheckIcon from "@mui/icons-material/Check";
// import CheckCircleIcon from "@mui/icons-material/CheckCircle";
// // import {
// //   updateAssignmentViewed,
// //   updateSubTopicProgressApi,
// //   updateAssignmentProgress,
// //   updateTopicProgressApi,
// // } from "../../service/services/moduleApi";
// import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
// import MenuIcon from "@mui/icons-material/Menu";
// import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
// import data from "../../../db3.json";
// import { getAllTopicSubTopicsApi } from "../../service/services/palioManagementApi";

// const Accordion = styled((props) => (
//   <MuiAccordion disableGutters elevation={0} square {...props} />
// ))(({ theme }) => ({
//   "&:not(:last-child)": {
//     borderBottom: `1px solid ${theme.palette.divider}`,
//   },
//   "&::before": {
//     display: "none",
//   },
// }));

// const AccordionSummary = styled((props) => (
//   <MuiAccordionSummary
//     expandIcon={<ArrowForwardIosSharpIcon sx={{ fontSize: "0.9rem" }} />}
//     {...props}
//   />
// ))(({ theme }) => ({
//   flexDirection: "row-reverse",
//   [`& .${accordionSummaryClasses.expandIconWrapper}.${accordionSummaryClasses.expanded}`]:
//   {
//     transform: "rotate(90deg)",
//   },
//   [`& .${accordionSummaryClasses.content}`]: {
//     marginLeft: theme.spacing(1),
//   },
// }));

// const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({}));

// const PalioStdViewPage = () => {
//   const theme = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down("md"));
//   const [drawerOpen, setDrawerOpen] = useState(false);
//   const [expanded, setExpanded] = useState(null);
//   const [courseData, setCourseData] = useState([]);
//   const [selectedTabItem, setSelectedTabItem] = useState("");
//   const [completedSubtopics, setCompletedSubtopics] = useState([]);
//   const [completedTopics, setCompletedTopics] = useState([]);
//   const [selectedTopicId, setSelectedTopicId] = useState("");
//   const [completedAssignments, setCompletedAssignments] = useState([]);
//   const [completedQuiz, setCompletedQuiz] = useState([]);
//   const [selectedQuizTopic, setSelectedQuizTopic] = useState("");
//   const [selectedAssignmentTopic, setSelectedAssignmentTopic] = useState("");
//   const [adminPage, setAdminPage] = useState(false);
//   //   const location = useLocation().state;
//   //   let { topicId, subTopicId } = useLocation().state || {};
//   const [assignmentProgress, setAssignmentProgress] = useState(false);
//   const topicId = useParams().topic;
//   const navigate = useNavigate();
//   //   const [selectTopic, setSelectTopic] = useState("");

//   const [deepSubTopicName, setDeepSubTopicName] = useState("");

//   const [subTopicsData, setSubTopicsData] = useState("");
//   const [deepTopicsData, setDeepTopicsData] = useState("");

//   //   const { topic } = useParams();
//   //   const location = useLocation();
//   // const { classId, subjectId, topicId } = useLocation().state || {};

//   // console.log(classId, subjectId, topicId);
//   // console.log(topicId);

//   // useEffect(() => {
//   //   // if (!classId || !subjectId || !topicId) return;

//   //   // Find the selected topic using all 3 keys
//   //   const selectedClass = data.classes.find((cls) => cls.id === classId);
//   //   const selectedSubject = selectedClass?.subjects?.find(
//   //     (subj) => subj.id === subjectId
//   //   );
//   //   const selectedTopic = selectedSubject?.topics?.find(
//   //     (topic) => topic.id === topicId
//   //   );

//   //   if (selectedTopic) {
//   //     setCourseData(selectedTopic); // topic with subTopics
//   //     const firstSubTopic = selectedTopic.subTopics?.[0];
//   //     const firstDeepSubTopic = firstSubTopic?.deepSubTopics?.[0];

//   //     if (firstSubTopic && firstDeepSubTopic) {
//   //       setExpanded(firstSubTopic.id);
//   //       setSelectedTabItem(firstDeepSubTopic);
//   //     }
//   //   }
//   // }, [classId, subjectId, topicId]);

//   const getAllTopicSubTopicsData = async (topic_id) => {
//     let response;
//     try {
//       response = await getAllTopicSubTopicsApi(topic_id);
//     } catch (error) {
//       throw error;
//     } finally {
//       // console.log(response?.data?.getAllTopicSubTopics);
//       setSubTopicsData(response);
//       setCourseData(response?.data?.getAllTopicSubTopics);
//       // console.log(subTopicsData.length);
//       // if (response?.data?.getAllTopicSubTopics.length > 0) {
//       //   setScreenLoader(false);
//       // } else {
//       //   setTimeout(() => {
//       //     setScreenLoader(false);
//       //   }, 2000);
//       // }
//     }
//   };

//   useEffect(() => {
//     getAllTopicSubTopicsData(topicId);
//   },[])

//   const handleChange = (panel) => (event, isExpanded) => {
//     setExpanded(isExpanded ? panel : null);
//   };

//   const handleListItemClick = (deepSubTopic, subTopic) => {
//     setSelectedTabItem(deepSubTopic);
//     setDeepSubTopicName(deepSubTopic.id);
//   };

//   const handleTopicButton = () => {
//     navigate("/student/dashboard");
//   };

//   const getUserName = localStorage.getItem("userName");

//   const renderContentList = () => {
//     if (!courseData?.name) return <Typography>No topic data found.</Typography>;
//     // if (!subTopicsData.length > 0) return <Typography>No topic data found.</Typography>;

//     return (
//       <Box>
//         {/* Topic Name */}
//         {/* <Typography variant="h6" fontWeight={600} mb={2}>
//           {courseData.name}
//         </Typography> */}

//         <Box
//           sx={{ borderBottom: "1px solid #aaa" }}
//           display="flex"
//           justifyContent="center"
//         >
//           {/* <Typography variant="h6" textAlign="center" marginY="6px" fontWeight={600}>
//               {selectedTopic.name}
//             </Typography> */}
//           <Button
//             onClick={handleTopicButton}
//             size="large"
//             variant="contained"
//             sx={{ marginY: "6px", borderRadius: "6px" }}
//           >
//             {courseData.name || "Topic"}
//           </Button>
//         </Box>

//         <List>
//           {courseData.subTopics.map((subTopic) => (
//             <Accordion
//               key={subTopic.id}
//               expanded={expanded === subTopic.id}
//               onChange={handleChange(subTopic.id)}
//             >
//               <AccordionSummary>
//                 <Typography>{subTopic.name}</Typography>
//               </AccordionSummary>
//               <AccordionDetails>
//                 <List disablePadding>
//                   {subTopic.deepSubTopics?.map((deep) => (
//                     <ListItemButton
//                       key={deep.id}
//                       selected={selectedTabItem?.id === deep.id}
//                       onClick={() => handleListItemClick(deep, subTopic)}
//                     >
//                       <ListItemText primary={deep.name} />
//                     </ListItemButton>
//                   ))}
//                 </List>
//               </AccordionDetails>
//             </Accordion>
//           ))}
//         </List>
//       </Box>
//     );
//   };

//   return (
//     <>
//       <Box
//         sx={{
//           display: "flex",
//           justifyContent: "center",
//         }}
//       >
//         <Box
//           display="flex"
//           justifyContent="space-between"
//           sx={{
//             width: { xs: "100%", sm: "100%", md: "98%", lg: "98%", xl: "98%" },
//             paddingX: "10px",
//           }}
//         >
//           <Box
//             width={!adminPage ? "100%" : "auto"}
//             display="flex"
//             gap={2}
//             justifyContent={isMobile ? "space-between" : "left"}
//             alignItems="center"
//           >
//             <Box>
//               {isMobile && (
//                 <Button
//                   variant="outlined"
//                   onClick={() => setDrawerOpen(true)}
//                   sx={{ padding: 0, borderRadius: "5px" }}
//                 >
//                   <MenuIcon fontSize="large" />
//                 </Button>
//               )}
//             </Box>
//             {/* <Box>
//               <Button
//                 variant="contained"
//                 onClick={() => handleBackButton()}
//                 startIcon={<ArrowBackOutlinedIcon fontSize="medium" />}
//                 sx={{
//                   fontWeight: "600",
//                   fontSize: "18px",
//                   textTransform: "none",
//                   borderRadius: "5px",
//                 }}
//               >
//                 Back
//               </Button>
//             </Box> */}
//           </Box>
//         </Box>
//       </Box>
//       {/* {isMobile && (
//         <Button  variant="outlined" onClick={() => setDrawerOpen(true)} sx={{ padding: 0, borderRadius:"5px" }}>
//           <MenuIcon fontSize="large" />
//         </Button>
//       )} */}
//       <div className={styled1.dashboard_main_conatiner}>
//         <Box
//           sx={{
//             width: { xs: "100%", sm: "100%", md: "98%", lg: "98%", xl: "98%" },
//             display: "grid",
//             gridTemplateColumns: {
//               md: "1fr 3fr",
//               xl: "1.2fr 5fr",
//             },
//             gap: "20px",
//           }}
//         >
//           {/* Mobile Drawer */}
//           {isMobile && (
//             <Drawer
//               anchor="left"
//               open={drawerOpen}
//               onClose={() => setDrawerOpen(false)}
//               sx={{
//                 "& .MuiDrawer-paper": {
//                   width: "80%",
//                   maxWidth: "300px",
//                   padding: "10px",
//                 },
//               }}
//             >
//               {renderContentList()}
//             </Drawer>
//           )}

//           {/* Desktop Accordion */}
//           {!isMobile && (
//             <Box
//               className={styled1.dashboard_menu_conatiner}
//               sx={{
//                 display: "flex",
//                 flexDirection: "column",
//                 // maxHeight: "90vh",
//                 // overflowY: "scroll",
//               }}
//             >
//               {renderContentList()}
//             </Box>
//           )}

//           <Box
//             sx={{
//               display: "flex",
//               flexDirection: "column",
//               gap: "20px",
//             }}
//           >
//             {/* {!selectedTabItem && (
//               <Box paddingTop="20px">
//                 <Box
//                   sx={{
//                     backgroundColor: "#fff",
//                     boxShadow: 2,
//                     borderRadius: "6px",
//                   }}
//                   padding="20px"
//                 >
//                   <Typography variant="h5" fontWeight="500">
//                     Hello, {getUserName || "Student"}
//                   </Typography>
//                   <Box>
//                     <ul
//                       style={{
//                         lineHeight: "30px",
//                         margin: "8px 0px",
//                         fontSize: "18px",
//                         fontWeight: "400",
//                         color: "#4f4f4f",
//                         listStyleType: "lower-alpha",
//                       }}
//                     >
//                       <li>Please select the subtopic first</li>
//                       <li>Choose the deeptopic</li>
//                       <li>Start your practice module</li>
//                     </ul>
//                   </Box>
//                 </Box>
//               </Box>
//             )} */}
//             {selectedTabItem && <Box>{deepSubTopicName}</Box>}
//           </Box>
//         </Box>
//       </div>
//     </>
//   );
// };

// export default PalioStdViewPage;
