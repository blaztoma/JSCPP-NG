#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main(){string s="1,234";s.erase(remove(s.begin(),s.end(),','),s.end());cout<<s;return 0;}
