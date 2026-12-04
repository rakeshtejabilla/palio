import React from "react";
import styled from "./HomePageDetail.module.css";
import { Typography, Box } from "@mui/material";

import logo from "../../assets/CommanceCollective-image.png";

function HomePageDetail() {
  return (
    <div className={styled.homepage_detail_mian_conatiner}>
      <Box
        className={styled.homepage_detail_conatiner}
        sx={{
          width: { xs: "100%", sm: "100%", md: "75%", lg: "75%", xl: "75%" },
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "1fr",
            lg: "2fr 1fr",
          },
        }}
      >
        <div className={styled.homepage_detail_textcontent} >
          <Typography variant="h5">
            Empowering Minds, Fueling Innovation.
          </Typography>
          <Typography variant="body1">
            Peer to peer activity, copyfarleft, copysol license, mutuality of
            creativity, transnational communities of democratic enterprises, are
            few new words that are born from new ideas that are changing the
            world, today. These new ideas are not captured in old language.
            Similarly, when an old system is unable to integrate the new energy
            for production, new expressions of modes of production come into
            being. Such modes of production can coexist with old modes of
            production. In being so, they may be exploited by old processes,
            parallely exist or lay the foundation to a thorough social change.
            Similar to the emergence of mercantile and factory methods of
            production in feudal order, a new proto mode of production is
            developing in the existing system. From GNU project to Wikipedia,
            from Cooperation jackson to C3N project, from variety of living
            commons to many learning commons are popping up in collaborative
            forms of organization and distributed places of production. We
            observe such examples developing within the existing system for a
            few years now not as a macro political alternative but as a
            commons-based micro production alternative. This existing system,
            with its periodical crises and facilitating evermore accumulation
            and 
          </Typography>
          <Typography variant="body1">
            Radius is an innovative engineering community fostering creativity
            and collaboration. Join us in reshaping innovation and leading
            technological advancements in Industry 4.0 era.
          </Typography>
        </div>
        <div className={styled.homepage_detail_img}>
          <img
            src={logo}
            alt="aimg"
            style={{ height: "auto", width: "100%" }}
          />
        </div>
      </Box>
    </div>
  );
}

export default HomePageDetail;
