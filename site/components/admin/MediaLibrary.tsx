"use client";
import { CopyOutlined, DeleteOutlined } from "@ant-design/icons";
import { Button, Card, Col, Empty, Image, Popconfirm, Row } from "antd";
import { useMediaLibrary } from "@/hooks/useMediaLibrary";
import { adminMessages } from "@/lib/adminMessages";
import type { Picture } from "@/lib/media";
import { AdminHeading } from "./AdminHeading";
import { PictureUpload } from "./PictureUpload";

const { common, media: text } = adminMessages;

export function MediaLibrary({ pictures: initial }: { pictures: Picture[] }) {
  const { pictures, add, remove, copy } = useMediaLibrary(initial);

  return (
    <>
      <AdminHeading title={text.title} lead={text.lead}>
        <PictureUpload label={text.upload} multiple onUploaded={add} />
      </AdminHeading>
      {!pictures.length && <Empty description={text.empty} />}
      <Row gutter={[16, 16]}>
        {pictures.map((picture) => (
          <Col key={picture.key} xs={24} sm={12} lg={8}>
            <Card
              size="small"
              cover={
                <Image
                  src={picture.src}
                  alt={picture.key}
                  loading="lazy"
                  width="100%"
                  height={180}
                  className="object-contain"
                />
              }
              actions={[
                <Button key="copy" type="text" icon={<CopyOutlined />} onClick={() => copy(picture)}>
                  {text.copy}
                </Button>,
                <Popconfirm
                  key="delete"
                  title={text.deleteAsk}
                  okText={common.remove}
                  okButtonProps={{ danger: true }}
                  onConfirm={() => remove(picture.key)}>
                  <Button type="text" danger icon={<DeleteOutlined />}>
                    {common.remove}
                  </Button>
                </Popconfirm>,
              ]}>
              <Card.Meta title={picture.key.split("/").at(-1)} description={`${picture.width} × ${picture.height}`} />
            </Card>
          </Col>
        ))}
      </Row>
    </>
  );
}
