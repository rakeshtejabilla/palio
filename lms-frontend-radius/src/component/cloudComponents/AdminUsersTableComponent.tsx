import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import LinearProgress from '@mui/material/LinearProgress/LinearProgress';
import { blue } from '@mui/material/colors';

const AdminUsersTableComponent = ({ adminUsersData, isLoading }) => {

  return (
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 650 }} aria-label="admin users table">
        <TableHead>
          <TableRow sx={{bgcolor: blue[200]}}>
            <TableCell>Login ID</TableCell>
            <TableCell>Email / Username</TableCell>
            <TableCell>First Name</TableCell>
            <TableCell>Last Name</TableCell>
            <TableCell>School Name</TableCell>
            <TableCell>Created At</TableCell>
            <TableCell>Updated At</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
        {isLoading && (
            <TableRow>
              <TableCell colSpan={4} sx={{ padding: 0 }}>
                <LinearProgress sx={{ width: '100%' }} />
              </TableCell>
            </TableRow>
          )}
          {adminUsersData.map((user) => (
            <TableRow key={user.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
              <TableCell>{user.login_id || '-'}</TableCell>
              <TableCell component="th" scope="row">{user.email}</TableCell>
              <TableCell>{user.first_name}</TableCell>
              <TableCell>{user.last_name}</TableCell>
              <TableCell>{user.school?.name || '-'}</TableCell>
              <TableCell>{user.created_at || '-'}</TableCell>
              <TableCell>{user.updated_at || '-'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default AdminUsersTableComponent