const db = require("../db");

//1. ดึงข้อมูลที่เป็น role "User"
const getAllUsers = async (req, res) => {
    try{
        const [role] = await db.query(
            'SELECT role_id FROM roles WHERE role_name = ?',
            ['User']
        );

        if (role.length === 0 ) {
            return res.status(404).json({ message: 'ไม่พบบทบาทผู้ใช้งาน'});
        }

        const roleIdUser = role[0].role_id;

        const [users] = await db.query(
            'SELECT user_id, username, email, branch, faction_position FROM users WHERE role_id = ? ',
            [roleIdUser]
        );
        res.json(users);

    }catch (err){
        console.error(err);
        res.status(500).json({ message: 'ดึงข้อมูล user ล้มเหลว'})

    }
};


//2. สร้างกลุ่มใหม่ และเพิ่มสมาชิก
const createGroupWithMember = async (req, res) => {
    const { name, created_by, member_id } = req.body;

    if (!name || !created_by || !Array.isArray(member_id)) {
        return res.status(400).json({ message: 'ข้อมูลไม่ครบถ้วน'});
    }

    const connection = await db.getConnection();
    try{
        await connection.beginTransaction();

        // 2.1 สร้างกลุ่ม
        const [result] = await connection.query(
            'INSERT INTO `groups` (name, created_by) VALUE (?, ?)',
            [name, created_by]
        );

        const groupId = result.insertId;

        //2.2 เพิ่มสมาชิกลง group_member
        const memberInserts = member_id.map(userId => [groupId, userId]);
        await connection.query(
            'INSERT INTO group_member (group_id, user_id) VALUES ?',
            [memberInserts]
        );

        await connection.commit();
        res.status(201).json({ message: 'สร้างกลุ่มสำเร็จ', groupId});

    }catch(err){
        await connection.rollback();
        console.error(err);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในการสร้างกลุ่ม'});
    } finally{
        connection.release();
    }
}



//3. ดึงข้อมูลกลุ่มและสมาชิกในกลุ่ม 
const getGroupWithMembers = async (req, res) =>{
    try{
        //ดึงข้อมูลทั้งหมดของกลุ่มพร้อมสมาชิก
        const [groups] = await db.query(
            `SELECT g.group_id, g.name, u.user_id, u.username
            FROM  \`groups\` g
            LEFT JOIN group_member gm ON g.group_id = gm.group_id
            LEFT JOIN users u ON gm.user_id = u.user_id`

        );

        if (groups.length === 0){
            return res.status(404).json({ message: 'ไม่พบข้อมูลกลุ่ม'});
        }

        //สร้างโครงสร้างข้อมูลกลุ่มและสมาชิก
        const groupedData = groups.reduce((acc, group) => {
            //ถ้าเจอกล่มที่ไม่เคยถูกสร้าง acc
            if(!acc[group.group_id]){
                acc[group.group_id] = {
                    group_id: group.group_id,
                    name: group.name,
                    members:[]
                };
            }
            //เพิ่มสมาชิกลงกลุ่ม
            if (group.username) {
                acc[group.group_id].members.push({
                    user_id: group.user_id,
                    username: group.username
                });
            }
            return acc;


        },{});

        //ส่งข้อมูลกลับไปในรูปแบบกลุ่มและสมาชิก
        res.json(Object.values(groupedData));

    }catch(err){
        console.error(err);
        res.status(500).json({ message: "เกิดข้อผิดพลาดในการดึงกลุ่ม"});

    }
};

//4. แก้ไขชื่อกลุ่มและสมาชิก 
const updateGroupWithMember = async (req, res) => {
    const { group_id } = req.params;
    const { name, member_id } = req.body;// member_id หมายถึง user_id

    if (!name || !Array.isArray(member_id)) {
        return res.status(400).json({ message: 'ข้อมูลไม่ครบถ้วน'});
    }

    const connection = await db.getConnection();
    try{
        await connection.beginTransaction();

        //4.1 อัปเดตชื่อกลุ่ม
        await connection.query(
            'UPDATE `groups` SET name = ? WHERE group_id = ? ',
            [name, group_id]
        );

        //4.2 ลบสมาชิกเดิมทั้งหมดแล้วรอรับจากหน้าบ้าน
        await connection.query(
            'DELETE FROM group_member WHERE group_id = ?',
            [group_id]
        );

        //4.3เพิ่มสมาชิกใหม่ที่หน้าบ้านส่งมา
        const newMembers = member_id.map(userId => [group_id, userId]);
        await connection.query(
            'INSERT INTO group_member (group_id, user_id) VALUE ?',
            [newMembers]
        );

        await connection.commit();
        res.status(200).json({ message: 'แก้ไขกลุ่มเรียบร้อย'});

    } catch (err){
        await connection.rollback();
        console.error(err);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในการแก้ไขกลุ่ม'});
    }finally{
        connection.release();
    }
}


//5. ลบกลุ่ม
const deleteGroup = async (req, res) => {
    const { group_id } = req.params;

    try{
        await db.query('DELETE FROM `groups` WHERE group_id = ? ', [group_id]);
        res.status(200).json({ message: 'ลบกลุ่มเรียบร้อย'});
    }catch (err) {
        console.error(err);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในการลบกลุ่ม'});
    }
};

module.exports = { 
    getAllUsers, 
    createGroupWithMember, 
    getGroupWithMembers,
    updateGroupWithMember,
    deleteGroup };