"use client";

import { Button, Checkbox, Form, FormProps, Input } from "antd";
import Link from "next/link";
import styles from "./styles.module.scss";
import { GoogleOutlined } from "@ant-design/icons";

interface FormValues {
  username?: string;
  password?: string;
  remember?: string;
}

export const LoginForm = () => {
  const onFinish: FormProps<FormValues>["onFinish"] = (values) => {
    console.log("Success:", values);
  };

  const onFinishFailed: FormProps<FormValues>["onFinishFailed"] = (
    errorInfo
  ) => {
    console.log("Failed:", errorInfo);
  };
  return (
    <div>
      <Form
        name="basic"
        onFinish={onFinish}
        onFinishFailed={onFinishFailed}
        className={`${styles["login-wrapper"]} w-[400px]`}
      >
        <Form.Item<FormValues>
          name="username"
          rules={[{ required: true, message: "Please input your username!" }]}
          className="w-full dasdas123"
        >
          <Input placeholder="User name" className="w-full 123123" />
        </Form.Item>

        <Form.Item<FormValues>
          name="password"
          rules={[{ required: true, message: "Please input your password!" }]}
        >
          <Input.Password placeholder="Password" />
        </Form.Item>

        <div className="flex justify-between w-full px-10">
          <Form.Item<FormValues>
            name="remember"
            valuePropName="checked"
            wrapperCol={{ offset: 8, span: 16 }}
          >
            <Checkbox>Remember me</Checkbox>
          </Form.Item>
          <Link href="/forgot-password">Forgot Password?</Link>
        </div>

        <Button
          type="primary"
          htmlType="submit"
          className="w-full uppercase text-link"
        >
          Sign in
        </Button>
      </Form>

      <div className="mt-8 text-center">
        <p>
          Not a member?{" "}
          <Link href={"/register"} className="text-link">
            Register
          </Link>
        </p>
        <div className="mt-6">
          <p>
            or sign up with:
            <GoogleOutlined />
          </p>
        </div>
      </div>
    </div>
  );
};
