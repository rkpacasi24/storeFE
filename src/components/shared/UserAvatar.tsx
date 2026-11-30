import PersonIcon from '@mui/icons-material/Person'
import { getInitials } from '../../utils/avatar'

interface UserAvatarProps {
  name?: string
}

const UserAvatar = ({ name }: UserAvatarProps) => (
  <div className="style-avatar">
    {name?.trim() ? getInitials(name) : <PersonIcon fontSize="small" />}
  </div>
)

export default UserAvatar
