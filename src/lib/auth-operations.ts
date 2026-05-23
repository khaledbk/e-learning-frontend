import { gql } from "@apollo/client";

export const REGISTER_PARENT_MUTATION = gql`
  mutation RegisterParent($input: RegisterParentInput!) {
    registerParent(input: $input) {
      isAuthenticated
      studentCount
      students {
        studentId
        name
        dob
        grade
      }
      parent {
        parentId
        email
        firstName
        lastName
        region
        languagePreference
      }
    }
  }
`;

export const LOGIN_PARENT_MUTATION = gql`
  mutation LoginParent($input: LoginParentInput!) {
    loginParent(input: $input) {
      isAuthenticated
      studentCount
      students {
        studentId
        name
        dob
        grade
      }
      parent {
        parentId
        email
        firstName
        lastName
        region
        languagePreference
      }
    }
  }
`;

export const CURRENT_PARENT_SESSION_QUERY = gql`
  query CurrentParentSession {
    currentParentSession {
      isAuthenticated
      studentCount
      students {
        studentId
        name
        dob
        grade
      }
      parent {
        parentId
        email
        firstName
        lastName
        region
        languagePreference
      }
    }
  }
`;

export const LOGOUT_PARENT_MUTATION = gql`
  mutation LogoutParent {
    logoutParent {
      success
    }
  }
`;
