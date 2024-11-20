import { ReactNode } from 'react';

const DriveLayout = ({ children }: { children: ReactNode }) => {
    return (
        <div>
            <main>
                {children}
            </main>
        </div>
    );
};

export default DriveLayout;
