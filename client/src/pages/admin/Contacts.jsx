import React, { useState, useEffect } from "react";
import {
  Button,
  TextField,
  Typography,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Checkbox,
  ListItemText,
  Autocomplete,
} from "@mui/material";
import {
  Add,
  Delete,
  Edit,
  ExpandLess,
  ExpandMore,
  Search as SearchIcon,
  GroupAdd as GroupAddIcon,
} from "@mui/icons-material";
import { PiAddressBookFill } from "react-icons/pi";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";

const Contacts = () => {
  const [departments, setDepartments] = useState([]);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newPerson, setNewPerson] = useState({
    name: "",
    roleName: "",
    departmentId: null,
    note: "",
  });
  const [isEditing, setIsEditing] = useState(false);

  // สำหรับกลุ่ม
  const [groups, setGroups] = useState(() => {
    const stored = localStorage.getItem("contactGroups");
    return stored ? JSON.parse(stored) : [];
  });
  const [groupDialogOpen, setGroupDialogOpen] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: "", members: [] });
  //ทดสอบ
  const [allUsers, setAllUsers] = useState([]);

  // -----------------------------ค้นหา---------------------------
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredDepartments, setFilteredDepartments] = useState([]);
  useEffect(() => {
    if (!searchTerm) {
      // ถ้าไม่มีคำค้น ให้แสดง departments แบบเดิม พร้อมสถานะ open
      setFilteredDepartments(departments);
      return;
    }

    const filtered = departments
      .map((dept) => {
        const filteredRoles = dept.roles
          .map((role) => {
            const filteredMembers = role.members.filter((member) => {
              const name =
                typeof member === "object" ? member.username : member;

              const isMatch =
                name.toLowerCase().includes(searchTerm) ||
                role.roleName.toLowerCase().includes(searchTerm) ||
                dept.name.toLowerCase().includes(searchTerm) ||
                groups.some((group) =>
                  group.members.some(
                    (m) =>
                      m.username === name &&
                      group.name.toLowerCase().includes(searchTerm)
                  )
                );

              return isMatch;
            });

            return filteredMembers.length > 0
              ? {
                  ...role,
                  members: filteredMembers,
                  open: true, // ✅ เปิดอัตโนมัติเมื่อค้นหาเจอ
                }
              : null;
          })
          .filter(Boolean);

        return filteredRoles.length > 0
          ? { ...dept, roles: filteredRoles }
          : null;
      })
      .filter(Boolean);

    setFilteredDepartments(filtered);
  }, [searchTerm, departments, groups]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/contact/roleUser");
        const data = await res.json();

        // 👉 เก็บ user object ไว้ใช้กับ Autocomplete
        setAllUsers(data);

        // 👉 สร้างโครงสร้างสำหรับแสดง grouped view
        const grouped = {};

        data.forEach((user) => {
          const { branch, faction_position } = user;

          if (!grouped[branch]) {
            grouped[branch] = {};
          }

          if (!grouped[branch][faction_position]) {
            grouped[branch][faction_position] = [];
          }

          grouped[branch][faction_position].push(user.username); // ✅ ใช้ username สำหรับแสดง
        });

        const formatted = Object.entries(grouped).map(
          ([branch, positions]) => ({
            name: branch,
            roles: Object.entries(positions).map(([roleName, members]) => ({
              roleName,
              members,
              open: false,
            })),
          })
        );

        setDepartments(formatted);
      } catch (error) {
        console.error("โหลดข้อมูลล้มเหลว:", error);
      }
    };

    fetchUsers();
  }, []);

  //ดึงข้อมูลกลุ่ม
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/contact/get-group"
        );
        setGroups(res.data);
      } catch (err) {
        console.error("ดึงข้อมูลกลุ่มล้มเหลว:", err);
      }
    };

    fetchGroups();
  }, []);

  const handleToggleRole = (deptIndex, roleIndex) => {
    const updatedDepartments = [...departments];
    updatedDepartments[deptIndex].roles[roleIndex].open =
      !updatedDepartments[deptIndex].roles[roleIndex].open;
    setDepartments(updatedDepartments);
  };

  const handleSelectPerson = (person) => {
    const selectedDept = departments.find(
      (dept) => dept.name === person.department
    );
    const selectedRole = selectedDept.roles.find(
      (role) => role.roleName === person.role
    );
    const note = selectedRole.notes?.[person.name] || "";
    setSelectedPerson({ ...person, note });
  };

  // const getAllUniqueContacts = () => {
  //   const all = [];
  //   departments.forEach((dept) => {
  //     dept.roles.forEach((role) => {
  //       role.members.forEach((member) => {
  //         if (!all.includes(member)) all.push(member);
  //       });
  //     });
  //   });
  //   console.log("📦 Contacts:", all); // ⬅️ ดูตรงนี้ก่อนเลย
  //   return all;
  // };

  const [currentUser, setCurrentUser] = useState(null);

  //เช็ก user จาก localStorage ตอน Component โหลด
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setCurrentUser(user); // ต้องสร้าง useState
    } else {
      console.error("⚠️ ไม่พบ user ใน localStorage");
      // ถ้าอยาก redirect ไปหน้า login ก็ทำตรงนี้ได้เลย
    }
  }, []);

  const handleCreateGroup = async () => {
    console.log("Current User คือ:", currentUser); // 🪵 log ตรงนี้
    // เพิ่ม preventDefault เพื่อป้องกันการรีเฟรชหน้า

    try {
      //เก็บเพื่อจะได้รู้ว่าสร้างกลุ่มโดยใคร DB ต้องการ
      // ✅ ดึง userId จาก currentUser
      const currentUserId = currentUser?.userId;
      if (!currentUserId) {
        console.error("ไม่พบ user_id จาก currentUser");
        alert("ไม่สามารถสร้างกลุ่มได้ กรุณาเข้าสู่ระบบใหม่");
        return;
      }
      const response = await axios.post(
        "http://localhost:5000/api/contact/create-group",
        {
          name: newGroup.name,
          created_by: currentUserId,
          member_id: newGroup.members.map((member) => member.user_id), // สำคัญ!
        }
      );

      console.log("สร้างกลุ่มสำเร็จ:", response.data);
      //หลังจากสร้างกลุ่มเสร็จ เราจะดึงข้อมูลกลุ่มและสมาชิกใหม่มาแสดง
      const groupResponse = await axios.get(
        "http://localhost:5000/api/contact/get-group"
      );
      setGroups(groupResponse.data); //อัพเดตข้อมูลและสมาชิก

      // รีเซ็ตฟอร์มหลังสร้างกลุ่ม
      setNewGroup({ name: "", members: [] });

      // ปิด dialog หลังสร้างกลุ่มเสร็จ
      setTimeout(() => {
        setGroupDialogOpen(false);
      }, 100);
    } catch (error) {
      console.error(
        "เกิดข้อผิดพลาดในการสร้างกลุ่ม:",
        error.response?.data || error.message
      );
    }
  };
  // เก็บลง localStorage ทุกครั้งที่ groups เปลี่ยน
  useEffect(() => {
    localStorage.setItem("contactGroups", JSON.stringify(groups));
  }, [groups]);

  // แก้ไขกลุ่ม
  const [editGroupDialogOpen, setEditGroupDialogOpen] = useState(false);
  const [editingGroupIndex, setEditingGroupIndex] = useState(null);
  const [editingGroup, setEditingGroup] = useState({ name: "", members: [] });

  const handleEditGroup = (index) => {
    const group = groups[index];
    setEditingGroupIndex(index);
    setEditingGroup({
      ...group,

      members: group.members,
    });
    setEditGroupDialogOpen(true);
  };
  const handleSaveEditedGroup = async () => {
    try {
      const memberIds = editingGroup.members.map((member) => member.user_id);

      const payload = {
        name: editingGroup.name,
        member_id: memberIds,
      };

      await axios.put(
        `http://localhost:5000/api/contact/get-group/${editingGroup.group_id}`,
        payload
      );

      // โหลดข้อมูลใหม่
      const res = await axios.get(
        "http://localhost:5000/api/contact/get-group"
      );
      setGroups(res.data);
      localStorage.setItem("contactGroups", JSON.stringify(res.data));
      setEditGroupDialogOpen(false);
    } catch (err) {
      console.error("Error updating group:", err);
      alert("เกิดข้อผิดพลาดในการแก้ไขกลุ่ม");
    }
  };

  //สามารถลบกลุ่มได้
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const handleDeleteGroup = async () => {
    try {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur(); // ✅ blur ก่อน
      }
      // เรียก API เพื่อลบกลุ่ม
      await axios.delete(
        `http://localhost:5000/api/contact/get-group/${editingGroup.group_id}`
      );

      // โหลดข้อมูลกลุ่มใหม่จาก backend
      const res = await axios.get(
        "http://localhost:5000/api/contact/get-group"
      );
      setGroups(res.data);
      localStorage.setItem("contactGroups", JSON.stringify(res.data));

      // ปิด dialog
      setEditGroupDialogOpen(false);
      setConfirmDeleteOpen(false);
    } catch (err) {
      console.error("Error deleting group:", err);
      alert("เกิดข้อผิดพลาดในการลบกลุ่ม");
    }
  };
  const handleCloseGroupDialog = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setGroupDialogOpen(false);
  };

  const handleCloseEditGroupDialog = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setEditGroupDialogOpen(false);
  };

  const handleCloseConfirmDeleteDialog = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur(); // ✅ blur ก่อน
    }
    setConfirmDeleteOpen(false); // ✅ แล้วค่อยปิด Dialog
  };

  return (
    <div className="flex flex-col md:flex-row max-w-7xl mx-auto my-8 gap-4">
      <div className="w-full md:w-2/3 order-1 md:order-1">
        <div className="p-5 bg-white border-2 border-[#8C1730] rounded-lg shadow-lg h-full">
          {/* Title */}
          <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-[#c097a1]">
            <div className="flex items-center">
              <PiAddressBookFill className="text-black text-2xl mr-2" />
              <h1 className="text-2xl font-bold text-slate-800">
                สมุดรายชื่อทั้งหมด
              </h1>
            </div>
            <TextField
              placeholder="search name, group, role"
              variant="outlined"
              size="small"
              className="w-1/3"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
              InputProps={{
                startAdornment: <SearchIcon style={{ marginRight: "8px" }} />,
              }}
            />
          </div>

          {/* Main Section */}
          <div className="flex h-[60vh] overflow-y-auto p-6 border-2 border-[#CDA0A0] rounded-lg">
            <div className="w-2/3 pr-6 border-r-2 border-gray-300">
              {filteredDepartments.map((department, deptIndex) => (
                <div key={department.id} className="mb-6">
                  <h2 className="text-xl font-bold mb-4 text-slate-800">{department.name}</h2>
                  {department.roles.map((role, roleIndex) => (
                    <div key={roleIndex} className="mb-4">
                      <div
                        className="flex items-center justify-between cursor-pointer"
                        onClick={() => handleToggleRole(deptIndex, roleIndex)}
                      >
                        <Typography className="font-semibold text-slate-800">
                          {role.roleName}
                        </Typography>
                        {role.open ? <ExpandLess /> : <ExpandMore />}
                      </div>
                      <Collapse in={role.open}>
                        <ul className="list-disc list-inside mt-2 pl-4">
                          {role.members.map((member, idx) => {
                            const isObject =
                              typeof member === "object" && member !== null;
                            const name = isObject ? member.username : member;
                            const id =
                              isObject && member.user_id
                                ? member.user_id
                                : `temp-${idx}`; // ⚡ กำหนด id ชัวร์ ๆ

                            return (
                              <li
                                key={id}
                                className="mb-1 text-gray-700 cursor-pointer hover:underline"
                                onClick={() =>
                                  handleSelectPerson({
                                    name,
                                    role: role.roleName,
                                    department: department.name,
                                  })
                                }
                              >
                                {typeof name === "string"
                                  ? name
                                  : JSON.stringify(name)}
                              </li>
                            );
                          })}
                        </ul>
                      </Collapse>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="w-1/3 pl-6">
              <h3 className="font-semibold text-lg text-gray-600">Details</h3>
              {selectedPerson ? (
                <div className="mt-4 text-slate-800">
                  <Typography>
                    <strong>ชื่อ:</strong> {selectedPerson.name}
                  </Typography>
                  <Typography>
                    <strong>สาขา:</strong> {selectedPerson.department}
                  </Typography>
                  <Typography>
                    <strong>หน่วยงาน:</strong> {selectedPerson.role}
                  </Typography>
                  <Typography>
                    <strong>กลุ่ม:</strong>{" "}
                    {groups
                      .filter((group) =>
                        group.members.some(
                          (member) => member.username === selectedPerson.name
                        )
                      )
                      .map((group) => group.name)
                      .join(", ") || "ไม่อยู่ในกลุ่มใด"}
                  </Typography>
                  <Typography>
                    <strong>หมายเหตุ:</strong> {selectedPerson.note}
                  </Typography>
                </div>
              ) : (
                <p className="text-gray-500 mt-4">เลือกชื่อเพื่อดูรายละเอียด</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/*------------------------------------------------ กลุ่ม ---------------------------------*/}

      <div className="w-full md:w-1/3 order-2 md:order-2">
        <div className="p-5 bg-white border-2 border-[#8C1730] rounded-lg shadow-lg h-full overflow-y-auto">
          <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-[#c097a1]">
            <div className="flex items-center">
              <PiAddressBookFill className="text-black text-2xl mr-2" />
              <h1 className="text-2xl font-bold text-slate-800">
                กลุ่มทั้งหมด
              </h1>
            </div>
            <Button
              variant="outlined"
              startIcon={<GroupAddIcon />}
              onClick={() => setGroupDialogOpen(true)}
              sx={{
                color: "black",
                borderColor: "#8C1730",
                "&:hover": {
                  color: "white",
                  backgroundColor: "#8C1730",
                },
              }}
            >
              สร้างกลุ่มใหม่
            </Button>
          </div>

          {/* Dialog สร้างกลุ่ม */}
          <Dialog
            open={groupDialogOpen}
            keepMounted={false}
            onClose={handleCloseGroupDialog}
            PaperProps={{ sx: { width: "500px" } }}
          >
            <DialogTitle>สร้างกลุ่มใหม่</DialogTitle>
            <DialogContent>
              <TextField
                autoFocus
                label="ชื่อกลุ่ม"
                fullWidth
                value={newGroup.name}
                onChange={(e) =>
                  setNewGroup({ ...newGroup, name: e.target.value })
                }
                margin="normal"
                className="green-textfield"
              />
              <Autocomplete
                multiple
                options={allUsers}
                value={newGroup.members}
                onChange={(e, newValue) =>
                  setNewGroup({ ...newGroup, members: newValue })
                }
                filterSelectedOptions
                getOptionLabel={(option) => option.username}
                isOptionEqualToValue={(option, value) =>
                  option.user_id === value.user_id
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="เลือกสมาชิก"
                    placeholder="พิมพ์ชื่อสมาชิก"
                    margin="normal"
                    className="green-textfield"
                  />
                )}
                sx={{ width: "100%" }}
              />
            </DialogContent>
            <DialogActions>
              <Button
                sx={{
                  color: "#8C1730",
                  borderColor: "#8C1730",
                  "&:hover": { color: "white", backgroundColor: "#8C1730" },
                }}
                onClick={handleCloseGroupDialog}
              >
                ยกเลิก
              </Button>
              <Button
                sx={{
                  color: "#8C1730",
                  borderColor: "#8C1730",
                  "&:hover": { color: "white", backgroundColor: "#8C1730" },
                }}
                onClick={handleCreateGroup}
                disabled={!newGroup.name || newGroup.members.length === 0}
              >
                สร้าง
              </Button>
            </DialogActions>
          </Dialog>

          {/* กลุ่มทั้งหมด */}
          {/* <div className="flex h-[60vh] overflow-y-auto p-6 border-2 border-[#8C1730] rounded-lg"> */}
          <div className="overflow-y-auto h-[60vh] p-6 border-2 border-[#CDA0A0] rounded-lg">
            <div className="mt-6">
              {groups.map((group, index) => (
                <div key={index} className="mb-4">
                  <div
                    className="flex items-center justify-between cursor-pointer"
                    onClick={() => {
                      const updatedGroups = [...groups];
                      updatedGroups[index].open = !updatedGroups[index].open;
                      setGroups(updatedGroups);
                      localStorage.setItem(
                        "contactGroups",
                        JSON.stringify(updatedGroups)
                      );
                    }}
                  >
                    <div className="flex items-center gap-1">
                      <Typography className="font-semibold  text-slate-800">
                        {group.name}
                      </Typography>
                      <Button
                        variant="text"
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditGroup(index);
                        }}
                        sx={{
                          color: "#8C1730",
                          "&:hover": { color: "#8C1730" },
                        }}
                      >
                        <Edit sx={{ fontSize: 18 }} />
                      </Button>
                    </div>
                    {group.open ? <ExpandLess /> : <ExpandMore />}
                  </div>
                  <Collapse in={group.open}>
                    <ul className="list-disc list-inside mt-2 pl-4 text-gray-700">
                      {group.members.map((member) => (
                        <li key={member.user_id}>{member.username}</li>
                        //  {group.members.map((member, idx) => (
                        // <li key={idx}>{member.username}</li>
                      ))}
                    </ul>
                  </Collapse>
                </div>
              ))}
            </div>

            {/* Dialog แก้ไขกลุ่ม */}
            <Dialog
              open={editGroupDialogOpen}
              keepMounted={false}
              onClose={handleCloseEditGroupDialog}
              PaperProps={{ sx: { width: "500px" } }}
            >
              <DialogTitle>แก้ไขกลุ่ม</DialogTitle>
              <DialogContent>
                <TextField
                  autoFocus
                  label="ชื่อกลุ่ม"
                  fullWidth
                  value={editingGroup.name}
                  onChange={(e) =>
                    setEditingGroup({ ...editingGroup, name: e.target.value })
                  }
                  margin="normal"
                  className="green-textfield"
                />
                <Autocomplete
                  multiple
                  options={allUsers.sort((a, b) =>
                    a.username.localeCompare(b.username, "th")
                  )}
                  value={editingGroup.members}
                  onChange={(e, newValue) =>
                    setEditingGroup({ ...editingGroup, members: newValue })
                  }
                  filterSelectedOptions
                  getOptionLabel={(option) => option.username}
                  isOptionEqualToValue={(option, value) =>
                    option.user_id === value.user_id
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="สมาชิกกลุ่ม"
                      placeholder="พิมพ์ชื่อสมาชิก"
                      margin="normal"
                      className="green-textfield"
                    />
                  )}
                  sx={{ width: "100%" }}
                />
              </DialogContent>
              {/* ปุ่มลบกลุ่ม */}
              <DialogActions className="w-full px-4 pb-4">
                <div className="flex justify-between items-center w-full">
                  <Button
                    startIcon={<DeleteIcon />}
                    sx={{
                      color: "#8C1730",
                      "&:hover": { color: "white", backgroundColor: "#8C1730" },
                    }}
                    onClick={() => setConfirmDeleteOpen(true)}
                  >
                    ลบกลุ่ม
                  </Button>
                  <div className="flex space-x-2">
                    <Button
                      sx={{
                        color: "#8C1730",
                        "&:hover": {
                          color: "white",
                          backgroundColor: "#8C1730",
                        },
                      }}
                      onClick={handleCloseEditGroupDialog}
                    >
                      ยกเลิก
                    </Button>
                    <Button
                      sx={{
                        color: "#8C1730",
                        "&:hover": {
                          color: "white",
                          backgroundColor: "#8C1730",
                        },
                      }}
                      onClick={handleSaveEditedGroup}
                    >
                      บันทึก
                    </Button>
                  </div>
                </div>
              </DialogActions>
            </Dialog>

            {/* Dialog ยืนยันลบ */}
            <Dialog
              open={confirmDeleteOpen}
              onClose={handleCloseConfirmDeleteDialog} // onClose เพื่อปิด Dialog และจัดการ focus
              aria-hidden={confirmDeleteOpen ? "false" : "true"} // แทนที่ aria-hidden ด้วย inert เพื่อจัดการ focus
            >
              <DialogTitle>ยืนยันการลบกลุ่ม</DialogTitle>
              <DialogContent>
                <Typography>
                  คุณแน่ใจหรือไม่ว่าต้องการลบกลุ่ม "{editingGroup.name}"?
                </Typography>
              </DialogContent>
              <DialogActions>
                <Button autoFocus onClick={handleCloseConfirmDeleteDialog}>
                  ยกเลิก
                </Button>
                <Button
                  onClick={handleDeleteGroup}
                  sx={{
                    color: "#8C1730",
                    "&:hover": { color: "white", backgroundColor: "#8C1730" },
                  }}
                >
                  ลบ
                </Button>
              </DialogActions>
            </Dialog>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contacts;
